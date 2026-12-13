"""Offline regressions for routing, credential boundaries and settings."""
import asyncio
from pathlib import Path
from unittest.mock import patch

import httpx
import pytest
from fastapi.testclient import TestClient

from sentinelseo.ai.embeddings import embed_texts
from sentinelseo.ai.provider import ai_complete, ai_stream
from sentinelseo.db.models import AppSettings
from sentinelseo.db.session import SessionLocal
from sentinelseo.proxy import CrawlRoutes, ProxySettings
from sentinelseo.web import api

SERVER = "http://127.0.0.1:8080"


def test_settings_roundtrip(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("SCRAWLY_DATA_DIR", str(tmp_path))
    client = TestClient(api.app)
    payload = {"proxy_mode": "smart", "proxy_server": SERVER,
               "proxy_username": "test", "proxy_password": "sample-password"}
    try:
        saved = client.put("/api/settings", json=payload)
        assert saved.status_code == 200 and "sample-password" not in saved.text
        assert client.get("/api/settings").json()["proxy_password"] == ""
        with SessionLocal() as db:
            assert "sample-password" not in str(db.query(AppSettings).one().data)
        client.put("/api/settings", json={"proxy_password": "", "proxy_mode": "ai"})
        assert api._ai_config()["routing"].password == "sample-password"
        assert client.put("/api/settings", json={"proxy_server": "http://bad:pwd@other:80"}).status_code == 400
        assert api._ai_config()["routing"].server == SERVER
        with patch("httpx.head", return_value=httpx.Response(200)) as head:
            assert client.post("/api/proxy/test").json()["ok"]
            assert head.call_args.kwargs["proxy"].raw_auth == (b"test", b"sample-password")
        client.put("/api/settings", json={"proxy_server": "http://other:80"})
        assert api._ai_config()["routing"].password == ""
        assert api._ai_config()["routing"].server == "http://other:80"
    finally:
        client.put("/api/settings", json={"proxy_mode": "off", "proxy_server": "", "proxy_username": ""})


def test_ai_routing() -> None:
    for mode in ("smart", "ai"):
        cfg = {"base_url": "https://provider.example/v1", "api_key": "test", "model": "model",
               "routing": ProxySettings(mode, SERVER)}
        with patch("httpx.post", return_value=httpx.Response(200, json={
            "choices": [{"message": {"content": "OK"}}]})) as post:
            assert ai_complete(cfg, "system", "ping") == "OK"
            assert str(post.call_args.kwargs["proxy"].url) == SERVER
        with patch("httpx.stream") as stream:
            stream.return_value.__enter__.return_value = httpx.Response(
                200, text='data: {"choices":[{"delta":{"content":"OK"}}]}\n')
            assert list(ai_stream(cfg, "system", [])) == ["OK"]
            assert str(stream.call_args.kwargs["proxy"].url) == SERVER
        with patch("httpx.post", return_value=httpx.Response(200, json={
            "data": [{"embedding": [1]}]})) as post:
            assert embed_texts(["example"], cfg) == [[1]]
            assert str(post.call_args.kwargs["proxy"].url) == SERVER
        with patch("httpx.post", side_effect=httpx.ConnectError("offline")) as post:
            with pytest.raises(httpx.ConnectError):
                ai_complete(cfg, "system", "ping")
            assert post.call_count == 1
    assert ProxySettings().ai_options("https://provider.example") == {}
    for host in ("localhost", "127.0.0.1", "192.168.0.22", "[::1]", "ollama.local"):
        assert ProxySettings("ai", SERVER).ai_options(f"http://{host}:11434") == {"trust_env": False}


def test_smart_crawl_fallback() -> None:
    calls: list[str] = []

    def direct(request: httpx.Request) -> httpx.Response:
        calls.append("direct")
        if request.url.host == "blocked.example":
            raise httpx.ConnectTimeout("offline")
        return httpx.Response(429 if request.url.path == "/limited" else 200)

    def proxy(request: httpx.Request) -> httpx.Response:
        calls.append("proxy")
        return httpx.Response(200)

    async def run() -> None:
        routes = CrawlRoutes(ProxySettings("smart", SERVER))
        with patch("httpx.AsyncHTTPTransport", side_effect=[httpx.MockTransport(direct),
                                                           httpx.MockTransport(proxy)]):
            options = routes.options()
        async with httpx.AsyncClient(**options) as client:
            await client.get("https://open.example/")
            await client.get("https://open.example/limited")
            await client.get("https://blocked.example/")
            await client.head("https://blocked.example/again")
            assert calls == ["direct", "direct", "direct", "proxy", "proxy"]
            assert routes.browser_options("https://blocked.example/")["proxy"]["server"] == SERVER
            assert not routes.browser_options("https://open.example/")
            with pytest.raises(httpx.ConnectTimeout):
                await client.get("https://blocked.example/", headers={"Authorization": "test"})
            assert calls[-1] == "direct"

    asyncio.run(run())
