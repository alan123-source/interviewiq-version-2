from datetime import timedelta

import pytest
from fastapi import Depends

from app.core.auth import get_current_user
from app.core.config import settings
from app.core.security import create_access_token, decode_access_token
from app.main import app
from app.models.user import User

CREDENTIALS = {"email": "sam@example.com", "password": "correct-horse-1"}
EVIL = "https://evil.example"


@pytest.fixture(autouse=True)
def user(client, monkeypatch):
    """Register a user with the shared client from conftest.py."""
    monkeypatch.setattr(settings, "AUTH_COOKIE_SECURE", False)
    monkeypatch.setattr(settings, "AUTH_COOKIE_SAMESITE", "lax")

    response = client.post(
        "/users/",
        json={"name": "Sam", **CREDENTIALS},
        headers={"Origin": origin()},
    )
    assert response.status_code == 201

    # conftest.py adds a trusted Origin to every request. Remove it, so that
    # each test here states exactly which Origin it sends.
    del client.headers["origin"]

    # A protected state-changing route that exists only during these tests
    def probe(current_user: User = Depends(get_current_user)):
        return {"id": current_user.id}

    routes = list(app.router.routes)
    app.add_api_route("/_test/probe", probe, methods=["POST"])

    yield response.json()

    app.router.routes[:] = routes


def origin():
    return settings.FRONTEND_ORIGINS[0]


def login(client):
    response = client.post(
        "/users/login", json=CREDENTIALS, headers={"Origin": origin()}
    )
    assert response.status_code == 200
    return response


def csrf_headers(client):
    token = client.get("/users/csrf").json()["csrf_token"]
    return {"Origin": origin(), "X-CSRF-Token": token}


def bearer_headers(client):
    response = client.post(
        "/users/token",
        data={
            "username": CREDENTIALS["email"],
            "password": CREDENTIALS["password"],
        },
    )
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_login_sets_cookie_and_hides_token(client):
    response = login(client)
    cookie = response.headers["set-cookie"].lower()

    assert set(response.json()) == {"id", "name", "email", "is_active"}
    assert "httponly" in cookie
    assert "samesite=lax" in cookie
    assert "path=/" in cookie
    assert f"max-age={settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60}" in cookie
    assert "domain=" not in cookie
    assert "secure" not in cookie
    assert response.headers["cache-control"] == "no-store"


def test_cookie_holds_jwt_that_is_not_in_body(client, user):
    response = login(client)
    token = client.cookies[settings.AUTH_COOKIE_NAME]

    assert decode_access_token(token)["sub"] == str(user["id"])
    assert token not in response.text


def test_secure_flag_is_configurable(client, monkeypatch):
    monkeypatch.setattr(settings, "AUTH_COOKIE_SECURE", True)
    assert "secure" in login(client).headers["set-cookie"].lower()


def test_invalid_credentials_set_no_cookie(client):
    response = client.post(
        "/users/login",
        json={**CREDENTIALS, "password": "wrong"},
        headers={"Origin": origin()},
    )
    assert response.status_code == 401
    assert "set-cookie" not in response.headers


def test_duplicate_registration(client):
    response = client.post(
        "/users/",
        json={"name": "Sam", **CREDENTIALS},
        headers={"Origin": origin()},
    )
    assert response.status_code == 409


def test_cookie_authenticates_current_user(client):
    login(client)
    response = client.get("/users/me")
    assert response.status_code == 200
    assert response.json()["email"] == CREDENTIALS["email"]


def test_no_credentials(client):
    response = client.get("/users/me")
    assert response.status_code == 401
    assert response.json() == {"detail": "Not authenticated"}
    assert client.get("/users/csrf").status_code == 401


def test_expired_cookie_is_rejected_and_can_be_cleared(client, user):
    token = create_access_token(str(user["id"]), expires_delta=timedelta(seconds=-1))
    client.cookies.set(settings.AUTH_COOKIE_NAME, token)

    assert client.get("/users/me").status_code == 401

    response = client.post("/users/logout", headers=csrf_headers(client))
    assert response.status_code == 204
    assert "max-age=0" in response.headers["set-cookie"].lower()


def test_logout_ends_session(client):
    login(client)
    response = client.post("/users/logout", headers=csrf_headers(client))
    assert response.status_code == 204
    assert "max-age=0" in response.headers["set-cookie"].lower()
    assert settings.AUTH_COOKIE_NAME not in client.cookies
    assert client.get("/users/me").status_code == 401


def test_logout_without_cookie(client):
    response = client.post("/users/logout", headers={"Origin": origin()})
    assert response.status_code == 204


@pytest.mark.parametrize("token", [None, "wrong"])
@pytest.mark.parametrize(
    "method,path",
    [
        ("POST", "/_test/probe"),
        ("POST", "/users/logout"),
        ("PATCH", "/interviews/1/start"),
        ("DELETE", "/resumes/1"),
    ],
)
def test_cookie_request_without_valid_csrf_token(client, method, path, token):
    login(client)
    headers = {"Origin": origin()}
    if token:
        headers["X-CSRF-Token"] = token

    response = client.request(method, path, headers=headers)
    assert response.status_code == 403
    assert response.json() == {"detail": "CSRF validation failed"}


def test_csrf_token_generation(client):
    login(client)
    response = client.get("/users/csrf")
    token = response.json()["csrf_token"]

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"
    assert len(token) == 64
    assert token != client.cookies[settings.AUTH_COOKIE_NAME]
    # Stable for the same session, so the frontend can keep it in memory
    assert client.get("/users/csrf").json()["csrf_token"] == token


def test_csrf_token_of_another_user(client):
    login(client)
    headers = csrf_headers(client)

    other = {"email": "ana@example.com", "password": "another-pass-1"}
    trusted = {"Origin": origin()}
    client.post("/users/", json={"name": "Ana", **other}, headers=trusted)
    client.cookies.clear()
    response = client.post("/users/login", json=other, headers=trusted)
    assert response.status_code == 200

    response = client.post("/_test/probe", headers=headers)
    assert response.status_code == 403
    assert response.json() == {"detail": "CSRF validation failed"}


def test_cookie_request_with_csrf_token(client):
    login(client)
    response = client.post("/_test/probe", headers=csrf_headers(client))
    assert response.status_code == 200


def test_csrf_token_from_another_session(client, user):
    login(client)
    headers = csrf_headers(client)
    other = create_access_token(str(user["id"]), expires_delta=timedelta(minutes=5))
    client.cookies.clear()
    client.cookies.set(settings.AUTH_COOKIE_NAME, other)

    response = client.post("/_test/probe", headers=headers)
    assert response.status_code == 403


def test_valid_csrf_token_from_untrusted_origin(client):
    login(client)
    headers = {**csrf_headers(client), "Origin": EVIL}
    assert client.post("/_test/probe", headers=headers).status_code == 403


@pytest.mark.parametrize("path", ["/users/", "/users/login", "/users/token"])
@pytest.mark.parametrize(
    "headers",
    [
        {"Origin": EVIL},
        {"Origin": "null"},
        {"Referer": f"{EVIL}/page"},
        {"Origin": EVIL, "Authorization": "Bearer x"},
    ],
)
def test_session_routes_reject_untrusted_origin(client, path, headers):
    response = client.post(path, json=CREDENTIALS, headers=headers)
    assert response.status_code == 403
    assert response.json() == {"detail": "Untrusted request origin"}


def test_login_with_stale_cookie_needs_no_csrf_token(client):
    client.cookies.set(settings.AUTH_COOKIE_NAME, "stale")
    login(client)


def test_token_endpoint_sets_no_cookie(client):
    assert bearer_headers(client)
    assert not client.cookies


def test_bearer_needs_no_csrf_token(client):
    headers = bearer_headers(client)
    assert client.get("/users/me", headers=headers).status_code == 200
    assert client.post("/_test/probe", headers=headers).status_code == 200

    # also when the browser sends a cookie, as Swagger UI may
    login(client)
    assert client.post("/_test/probe", headers=headers).status_code == 200


@pytest.mark.parametrize("value", ["Bearer invalid", "Bearer"])
def test_invalid_bearer_never_falls_back_to_cookie(client, value):
    login(client)
    response = client.post("/_test/probe", headers={"Authorization": value})
    assert response.status_code == 401


def test_other_authorization_scheme_still_needs_csrf_token(client):
    login(client)
    response = client.post(
        "/_test/probe", headers={"Authorization": "Basic eDp5"}
    )
    assert response.status_code == 403


def test_cors_preflight(client):
    headers = {
        "Origin": origin(),
        "Access-Control-Request-Method": "DELETE",
        "Access-Control-Request-Headers": "x-csrf-token,content-type",
    }
    response = client.options("/resumes/1", headers=headers)
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin()
    assert response.headers["access-control-allow-credentials"] == "true"

    response = client.options("/resumes/1", headers={**headers, "Origin": EVIL})
    assert "access-control-allow-origin" not in response.headers


def test_csrf_rejection_is_readable_by_frontend(client):
    login(client)
    response = client.post("/users/logout", headers={"Origin": origin()})
    assert response.status_code == 403
    assert response.headers["access-control-allow-origin"] == origin()


NEW_USER = {
    "name": "Ana",
    "email": "ana@example.com",
    "password": "another-pass-1",
}


@pytest.mark.parametrize(
    "headers",
    [
        {},
        {"Origin": "null"},
        {"Origin": EVIL},
        {"Referer": "http://localhost:3000/login"},
        {"Authorization": "Bearer x"},
    ],
    ids=["missing", "null", "untrusted", "referer-only", "bearer-only"],
)
def test_login_requires_trusted_origin(client, headers):
    response = client.post("/users/login", json=CREDENTIALS, headers=headers)
    assert response.status_code == 403
    assert response.json() == {"detail": "Untrusted request origin"}
    assert "set-cookie" not in response.headers


@pytest.mark.parametrize("path", ["/users/", "/users"])
@pytest.mark.parametrize(
    "headers",
    [{}, {"Origin": "null"}, {"Origin": EVIL}],
    ids=["missing", "null", "untrusted"],
)
def test_registration_requires_trusted_origin(client, path, headers):
    response = client.post(path, json=NEW_USER, headers=headers)
    assert response.status_code == 403

    # No account was created
    response = client.post(
        "/users/login",
        json={k: NEW_USER[k] for k in ("email", "password")},
        headers={"Origin": origin()},
    )
    assert response.status_code == 401


def test_swagger_origin_can_register_and_login(client):
    headers = {"Origin": settings.API_TRUSTED_ORIGINS[0]}
    response = client.post("/users/", json=NEW_USER, headers=headers)
    assert response.status_code == 201
    response = client.post("/users/login", json=CREDENTIALS, headers=headers)
    assert response.status_code == 200


@pytest.mark.parametrize(
    "extra",
    [{"Origin": EVIL}, {"Origin": "null"}, {"Referer": f"{EVIL}/x"}],
    ids=["untrusted", "null", "referer"],
)
def test_bearer_request_with_untrusted_origin(client, extra):
    headers = {**bearer_headers(client), **extra}
    response = client.post("/_test/probe", headers=headers)
    assert response.status_code == 403
    assert response.json() == {"detail": "Untrusted request origin"}


@pytest.mark.parametrize(
    "extra",
    [{}, {"Origin": "http://localhost:8000"}],
    ids=["no-origin", "swagger-origin"],
)
def test_valid_bearer_request_without_csrf_token(client, extra):
    headers = {**bearer_headers(client), **extra}
    assert client.post("/_test/probe", headers=headers).status_code == 200


def test_cookie_request_without_origin_still_needs_csrf_token(client):
    login(client)
    assert client.post("/_test/probe").status_code == 403

    token = client.get("/users/csrf").json()["csrf_token"]
    response = client.post("/_test/probe", headers={"X-CSRF-Token": token})
    assert response.status_code == 200
