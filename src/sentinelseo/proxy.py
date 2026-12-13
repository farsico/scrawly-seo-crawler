"""Per-audit proxy routing. Never modify process-wide proxy variables."""
from __future__ import annotations

import ipaddress
import os
import ssl
from dataclasses import dataclass, field
from typing import Any
from urllib.parse import urlsplit

import httpx
from cryptography.fernet import Fernet

from sentinelseo.desktop import _app_data_dir


def password_cipher() -> Fernet:
    """Keep the per-user encryption key outside settings and exported projects."""
    path = _app_data_dir() / "proxy.key"
    try:
        fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    except FileExistsError:
        return Fernet(path.read_bytes())
    key = Fernet.generate_key()
    with os.fdopen(fd, "wb") as stream:
        stream.write(key)
    return Fernet(key)


def local_host(host: str) -> bool:
    host = host.lower().rstrip(".")
    try:
        return not ipaddress.ip_address(host).is_global
    except ValueError:
        return "." not in host or host.endswith((".localhost", ".local", ".internal", ".lan", ".home.arpa"))


@dataclass(frozen=True)
class ProxySettings:
    mode: str = "off"
    server: str = ""
    username: str = field(default="", repr=False)
    password: str = field(default="", repr=False)

    @classmethod
    def read(cls, settings: dict[str, Any]) -> ProxySettings:
        mode = settings.get("proxy_mode", "off")
        server = settings.get("proxy_server", "")
        user = settings.get("proxy_username", "")
        password = settings.get("proxy_password", "")
        if not all(isinstance(v, str) for v in (mode, server, user, password)):
            raise ValueError("Invalid proxy settings.")
        server = server.strip()
        user = user.strip()
        if mode not in ("off", "ai", "smart") or (mode != "off" and not server):
            raise ValueError("Choose a proxy mode and enter a server address.")
        if server:
            parsed = urlsplit(server)
            if (parsed.scheme not in ("http", "https", "socks5") or not parsed.hostname
                    or not parsed.port or parsed.username is not None or parsed.path not in ("", "/")
                    or parsed.query or parsed.fragment or "\\" in server or "%" in server
                    or any(c.isspace() or ord(c) < 32 for c in server)):
                raise ValueError("Use a proxy URL with a host and port only.")
            host = httpx.URL(server).raw_host.decode("ascii")
            if ":" in host:
                host = f"[{host}]"
            server = f"{parsed.scheme}://{host}:{parsed.port}"
            if parsed.scheme == "socks5" and user:
                raise ValueError("Chromium requires a SOCKS5 server without authentication.")
        if (password and not user) or (user and not server) or ":" in user:
            raise ValueError("Check the proxy username.")
        return cls(mode, server, user, password)

    def connection(self) -> httpx.Proxy:
        auth = (self.username, self.password) if self.username else None
        return httpx.Proxy(self.server, auth=auth)

    def ai_options(self, url: str) -> dict[str, Any]:
        if self.mode == "off":
            return {}
        target = httpx.URL(url)
        if local_host(target.host):
            return {"trust_env": False}
        if target.scheme != "https":
            raise ValueError("Use HTTPS for remote AI providers when proxy routing is enabled.")
        return {"proxy": self.connection(), "trust_env": False}


class CrawlRoutes:
    """Remember successful fallback per origin only for this audit."""

    def __init__(self, settings: ProxySettings | None = None) -> None:
        self.settings = settings or ProxySettings()
        self.proxied: set[tuple[str, str, int | None]] = set()

    @staticmethod
    def origin(url: httpx.URL) -> tuple[str, str, int | None]:
        return url.scheme, url.host, url.port

    def options(self, *, verify: bool = True) -> dict[str, Any]:
        if self.settings.mode == "off":
            return {"verify": verify}
        if self.settings.mode == "ai":
            return {"trust_env": False, "verify": verify}
        return {"transport": _SmartTransport(self), "trust_env": False}

    def browser_options(self, url: str) -> dict[str, Any]:
        if self.origin(httpx.URL(url)) not in self.proxied:
            return {}
        proxy = {"server": self.settings.server,
                 "bypass": "<local>,*.local,*.localhost,*.internal,*.lan,*.home.arpa,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,169.254.0.0/16,[fc00::]/7,[fe80::]/10"}
        if self.settings.username:
            proxy.update(username=self.settings.username, password=self.settings.password)
        return {"proxy": proxy}


class _SmartTransport(httpx.AsyncBaseTransport):  # type: ignore[misc]
    """Only retry a public read that failed to connect. HTTP responses are final."""

    def __init__(self, routes: CrawlRoutes) -> None:
        self.routes = routes
        self.direct = httpx.AsyncHTTPTransport(trust_env=False)
        self.proxy = httpx.AsyncHTTPTransport(proxy=routes.settings.connection(), trust_env=False)

    async def handle_async_request(self, request: httpx.Request) -> httpx.Response:
        origin = self.routes.origin(request.url)
        if (request.method not in ("GET", "HEAD") or local_host(request.url.host)
                or request.extensions.get("scrawly_private") or "authorization" in request.headers
                or ("cookie" in request.headers and request.url.scheme != "https")):
            return await self.direct.handle_async_request(request)
        if origin not in self.routes.proxied:
            try:
                return await self.direct.handle_async_request(request)
            except (httpx.ConnectError, httpx.ConnectTimeout) as exc:
                # A certificate failure must not trigger another route.
                if isinstance(exc.__cause__, ssl.SSLError) or "CERTIFICATE_VERIFY_FAILED" in str(exc):
                    raise
        try:
            response = await self.proxy.handle_async_request(request)
        except httpx.TransportError:
            self.routes.proxied.discard(origin)
            raise
        if response.status_code != 407:
            self.routes.proxied.add(origin)
        return response

    async def aclose(self) -> None:
        try:
            await self.direct.aclose()
        finally:
            await self.proxy.aclose()
