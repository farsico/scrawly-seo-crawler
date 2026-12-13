"""The WordPress connector reports the site's own reason and finds its REST route."""
import httpx
import pytest
import respx

from sentinelseo.wp.connector import ScrawlyConnectionError, ScrawlyConnectorClient

QUERY = {"rest_route": "/scrawly/v1/status"}


def test_query_route_404_falls_back_to_pretty_route(respx_mock: respx.MockRouter) -> None:
    respx_mock.get("https://site.test/", params=QUERY).mock(return_value=httpx.Response(
        404, json={"code": "rest_no_route", "message": "No route was found."}))
    respx_mock.get("https://site.test/wp-json/scrawly/v1/status").mock(return_value=httpx.Response(
        200, json={"wp_version": "6.7", "seo_plugin": "yoast"}))
    c = ScrawlyConnectorClient("https://site.test", "sk_test")
    assert c.status()["wp_version"] == "6.7"


def test_bad_key_shows_the_plugin_message(respx_mock: respx.MockRouter) -> None:
    respx_mock.get(url__regex=r"https://site\.test/.*").mock(return_value=httpx.Response(
        401, json={"code": "scrawly_forbidden",
                   "message": "Invalid or missing Scrawly connection key."}))
    c = ScrawlyConnectorClient("https://site.test", "bad")
    with pytest.raises(ScrawlyConnectionError, match="Invalid or missing Scrawly connection key"):
        c.status()


def test_firewall_page_is_named(respx_mock: respx.MockRouter) -> None:
    respx_mock.get(url__regex=r"https://site\.test/.*").mock(return_value=httpx.Response(
        403, text="<html><body>Blocked</body></html>",
        headers={"content-type": "text/html"}))
    c = ScrawlyConnectorClient("https://site.test", "sk_test")
    with pytest.raises(ScrawlyConnectionError, match="firewall or security plugin"):
        c.status()


def test_missing_plugin_is_named(respx_mock: respx.MockRouter) -> None:
    respx_mock.get(url__regex=r"https://site\.test/.*").mock(return_value=httpx.Response(
        404, json={"code": "rest_no_route", "message": "No route was found."}))
    c = ScrawlyConnectorClient("https://site.test", "sk_test")
    with pytest.raises(ScrawlyConnectionError, match="plugin is not active"):
        c.status()
