"""Pluggable AI provider for generating SEO fix suggestions.

Two wire formats cover every popular provider:
  - "anthropic"  → POST {base}/v1/messages (x-api-key + anthropic-version)
  - "openai"     → POST {base}/chat/completions (Bearer) — OpenAI-compatible,
                   which also covers DeepSeek, OpenRouter, GLM, Nara Router,
                   Together, Groq, and any custom OpenAI-compatible endpoint.

A rate-limited (429) or busy (503) provider is retried once, after the delay its
Retry-After header asks for (capped at a few seconds).
"""
from __future__ import annotations

import json
import time
from typing import Any, Callable, Dict, Iterable, Iterator, List

import httpx

from sentinelseo.proxy import ProxySettings

_USER_AGENT = "Scrawly (+https://scrawly.app)"
_RETRY_STATUS = (429, 503)
_MAX_RETRY_WAIT = 3.0


class AIProviderError(RuntimeError):
    """The AI provider refused a request. The message is plain and safe to show."""


_HINTS = {
    401: "Check the API key.",
    403: "Check the API key's permissions.",
    404: "Check the provider address and the model name.",
    429: "The provider is limiting requests; free keys are often served last. Try again in a minute.",
    503: "The provider's servers are busy. Try again in a minute.",
}


def _check(resp: httpx.Response) -> None:
    """Raise AIProviderError carrying the provider's own explanation (e.g. "The
    requested model is not available") instead of a bare HTTP status line."""
    if resp.is_success:
        return
    data: Any = {}
    try:
        resp.read()
        data = resp.json()
    except (ValueError, httpx.HTTPError):
        data = {}
    msg: Any = ""
    if isinstance(data, dict):
        err = data.get("error")
        msg = (err.get("message") if isinstance(err, dict) else err) or data.get("message") or ""
    text = f"The AI provider returned an error ({resp.status_code})"
    text += f": {str(msg).strip()[:200]}" if msg else "."
    hint = _HINTS.get(resp.status_code)
    if hint:
        text += f" {hint}"
    raise AIProviderError(text)


def _retry_wait(resp: httpx.Response) -> float:
    """Seconds to wait before the one retry: the provider's Retry-After, capped."""
    try:
        wait = float(resp.headers.get("retry-after", ""))
    except (TypeError, ValueError):
        wait = 1.0
    return min(max(wait, 0.5), _MAX_RETRY_WAIT)


def _post(
    url: str, headers: Dict[str, str], payload: Dict[str, Any], timeout: float,
    routing: ProxySettings,
) -> httpx.Response:
    """POST once, then retry once while the provider is limiting or busy."""
    for attempt in (0, 1):
        resp = httpx.post(url, timeout=timeout, headers=headers, json=payload, **routing.ai_options(url))
        if attempt == 0 and resp.status_code in _RETRY_STATUS:
            time.sleep(_retry_wait(resp))
            continue
        return resp
    raise AssertionError("unreachable")


def _stream_events(
    url: str,
    headers: Dict[str, str],
    payload: Dict[str, Any],
    timeout: float,
    routing: ProxySettings,
    parse: Callable[[Iterable[str]], Iterator[str]],
) -> Iterator[str]:
    """Stream deltas, retrying once while the provider is limiting or busy."""
    for attempt in (0, 1):
        with httpx.stream(
            "POST", url, timeout=timeout, headers=headers, json=payload, **routing.ai_options(url)
        ) as resp:
            if attempt == 0 and resp.status_code in _RETRY_STATUS:
                resp.read()
                time.sleep(_retry_wait(resp))
                continue
            _check(resp)
            yield from parse(resp.iter_lines())
            return


def _parse_anthropic(lines: Iterable[str]) -> Iterator[str]:
    for line in lines:
        if not line or not line.startswith("data:"):
            continue
        data = line[5:].strip()
        if not data or data == "[DONE]":
            continue
        try:
            evt = json.loads(data)
        except ValueError:
            continue
        if evt.get("type") == "content_block_delta":
            text = (evt.get("delta") or {}).get("text")
            if text:
                yield str(text)


def _parse_openai(lines: Iterable[str]) -> Iterator[str]:
    for line in lines:
        if not line or not line.startswith("data:"):
            continue
        data = line[5:].strip()
        if data == "[DONE]":
            break
        try:
            evt = json.loads(data)
        except ValueError:
            continue
        choices = evt.get("choices") or [{}]
        delta = (choices[0].get("delta") or {}).get("content")
        if delta:
            yield str(delta)


# preset name → default {kind, base_url, model}. `base_url`/`model` are editable.
AI_PRESETS: Dict[str, Dict[str, str]] = {
    "anthropic": {"kind": "anthropic", "base_url": "https://api.anthropic.com", "model": "claude-sonnet-5"},
    "openai": {"kind": "openai", "base_url": "https://api.openai.com/v1", "model": "gpt-4o-mini"},
    "deepseek": {"kind": "openai", "base_url": "https://api.deepseek.com", "model": "deepseek-chat"},
    "openrouter": {"kind": "openai", "base_url": "https://openrouter.ai/api/v1", "model": "openai/gpt-4o-mini"},
    "glm": {"kind": "openai", "base_url": "https://open.bigmodel.cn/api/paas/v4", "model": "glm-4-flash"},
    "nara": {"kind": "openai", "base_url": "", "model": ""},
    "opencode": {"kind": "openai", "base_url": "", "model": ""},
    "custom": {"kind": "openai", "base_url": "", "model": ""},
}


def is_configured(cfg: Dict[str, Any]) -> bool:
    return bool(
        (cfg.get("api_key") or "").strip()
        and (cfg.get("base_url") or "").strip()
        and (cfg.get("model") or "").strip()
    )


def ai_complete(cfg: Dict[str, Any], system: str, prompt: str, max_tokens: int = 400) -> str:
    """Call the configured provider and return the assistant text. Raises on error."""
    if not is_configured(cfg):
        raise ValueError("AI is not configured (need api_key, base_url and model).")
    kind = (cfg.get("kind") or "openai").strip()
    key = str(cfg["api_key"]).strip()
    base = str(cfg["base_url"]).strip().rstrip("/")
    model = str(cfg["model"]).strip()

    if kind == "anthropic":
        resp = _post(
            f"{base}/v1/messages",
            headers={
                "x-api-key": key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
                "User-Agent": _USER_AGENT,
            },
            payload={
                "model": model,
                "max_tokens": max_tokens,
                "system": system,
                "messages": [{"role": "user", "content": prompt}],
            },
            timeout=45.0, routing=cfg.get("routing", ProxySettings()),
        )
        _check(resp)
        data = resp.json()
        return "".join(
            b.get("text", "") for b in data.get("content", []) if isinstance(b, dict)
        ).strip()

    # OpenAI-compatible chat completions.
    resp = _post(
        f"{base}/chat/completions",
        headers={
            "Authorization": f"Bearer {key}",
            "content-type": "application/json",
            "User-Agent": _USER_AGENT,
        },
        payload={
            "model": model,
            "max_tokens": max_tokens,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
        },
        timeout=45.0, routing=cfg.get("routing", ProxySettings()),
    )
    _check(resp)
    choice = resp.json()["choices"][0]["message"]["content"]
    return str(choice).strip()


def ai_stream(
    cfg: Dict[str, Any],
    system: str,
    messages: List[Dict[str, str]],
    max_tokens: int = 700,
) -> Iterator[str]:
    """Stream assistant text chunks from the configured provider.

    `messages` is a chat history of {role, content} (roles user/assistant);
    `system` is sent out-of-band (Anthropic) or prepended as a system message
    (OpenAI-compatible). Yields incremental text deltas. Raises on setup/HTTP
    errors so the caller can surface them.
    """
    if not is_configured(cfg):
        raise ValueError("AI is not configured (need api_key, base_url and model).")
    kind = (cfg.get("kind") or "openai").strip()
    key = str(cfg["api_key"]).strip()
    base = str(cfg["base_url"]).strip().rstrip("/")
    model = str(cfg["model"]).strip()

    if kind == "anthropic":
        yield from _stream_events(
            f"{base}/v1/messages",
            headers={
                "x-api-key": key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
                "User-Agent": _USER_AGENT,
            },
            payload={
                "model": model,
                "max_tokens": max_tokens,
                "system": system,
                "messages": messages,
                "stream": True,
            },
            timeout=60.0, routing=cfg.get("routing", ProxySettings()),
            parse=_parse_anthropic,
        )
        return

    # OpenAI-compatible streaming chat completions.
    yield from _stream_events(
        f"{base}/chat/completions",
        headers={
            "Authorization": f"Bearer {key}",
            "content-type": "application/json",
            "User-Agent": _USER_AGENT,
        },
        payload={
            "model": model,
            "max_tokens": max_tokens,
            "stream": True,
            "messages": [{"role": "system", "content": system}, *messages],
        },
        timeout=60.0, routing=cfg.get("routing", ProxySettings()),
        parse=_parse_openai,
    )
