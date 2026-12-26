from app.core.config import settings

UNTRUSTED_ORIGIN = "https://evil.example"


def test_user_registration_success(client):
    response = client.post(
        "/users/",
        json={
            "name": "Test User",
            "email": "testuser@example.com",
            "password": "StrongPass123",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["name"] == "Test User"
    assert data["email"] == "testuser@example.com"
    assert "password_hash" not in data


def test_user_registration_duplicate_email(client):
    user_data = {
        "name": "Test User",
        "email": "duplicate@example.com",
        "password": "StrongPass123",
    }

    first_response = client.post("/users/", json=user_data)
    second_response = client.post("/users/", json=user_data)

    assert first_response.status_code == 201
    assert second_response.status_code == 409


def test_user_registration_invalid_email(client):
    response = client.post(
        "/users/",
        json={
            "name": "Test User",
            "email": "invalid-email",
            "password": "StrongPass123",
        },
    )

    assert response.status_code == 422


def test_user_registration_short_password(client):
    response = client.post(
        "/users/",
        json={
            "name": "Test User",
            "email": "shortpass@example.com",
            "password": "123",
        },
    )

    assert response.status_code == 422


def register_user(client, email, name="Login User"):
    response = client.post(
        "/users/",
        json={
            "name": name,
            "email": email,
            "password": "StrongPass123",
        },
    )

    assert response.status_code == 201


def login_user(client, email):
    return client.post(
        "/users/login",
        json={
            "email": email,
            "password": "StrongPass123",
        },
    )


def test_user_login_success(client):
    register_user(client, "loginuser@example.com")

    response = login_user(client, "loginuser@example.com")

    assert response.status_code == 200
    assert response.json()["email"] == "loginuser@example.com"

    cookie_header = response.headers["set-cookie"].lower()

    assert cookie_header.startswith(f"{settings.AUTH_COOKIE_NAME}=")
    assert "httponly" in cookie_header
    assert "samesite=lax" in cookie_header
    assert "path=/" in cookie_header


def test_user_login_does_not_expose_token(client):
    register_user(client, "notoken@example.com")

    response = login_user(client, "notoken@example.com")

    assert set(response.json()) == {"id", "name", "email", "is_active"}
    assert client.cookies[settings.AUTH_COOKIE_NAME] not in response.text


def test_token_endpoint_returns_bearer_token(client):
    register_user(client, "tokenuser@example.com")

    response = client.post(
        "/users/token",
        data={
            "username": "tokenuser@example.com",
            "password": "StrongPass123",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert "set-cookie" not in response.headers


def test_user_login_invalid_password(client):
    client.post(
        "/users/",
        json={
            "name": "Login User",
            "email": "wrongpass@example.com",
            "password": "StrongPass123",
        },
    )

    response = client.post(
        "/users/login",
        json={
            "email": "wrongpass@example.com",
            "password": "WrongPassword123",
        },
    )

    assert response.status_code == 401
    assert "set-cookie" not in response.headers


def test_user_login_nonexistent_email(client):
    response = client.post(
        "/users/login",
        json={
            "email": "unknown@example.com",
            "password": "StrongPass123",
        },
    )

    assert response.status_code == 401


def test_get_profile_without_token(client):
    response = client.get("/users/me")

    assert response.status_code == 401


def test_get_profile_with_token(client):
    client.post(
        "/users/",
        json={
            "name": "Profile User",
            "email": "profileuser@example.com",
            "password": "StrongPass123",
        },
    )

    token_response = client.post(
        "/users/token",
        data={
            "username": "profileuser@example.com",
            "password": "StrongPass123",
        },
    )

    token = token_response.json()["access_token"]

    response = client.get(
        "/users/me",
        headers={
            "Authorization": f"Bearer {token}",
        },
    )

    assert response.status_code == 200
    assert response.json()["email"] == "profileuser@example.com"


def test_get_profile_with_cookie(client):
    register_user(client, "cookieuser@example.com")
    login_user(client, "cookieuser@example.com")

    response = client.get("/users/me")

    assert response.status_code == 200
    assert response.json()["email"] == "cookieuser@example.com"


def test_logout_clears_cookie(client):
    register_user(client, "logoutuser@example.com")
    login_user(client, "logoutuser@example.com")

    csrf_token = client.get("/users/csrf").json()["csrf_token"]

    response = client.post(
        "/users/logout",
        headers={"X-CSRF-Token": csrf_token},
    )

    assert response.status_code == 204
    assert "max-age=0" in response.headers["set-cookie"].lower()
    assert settings.AUTH_COOKIE_NAME not in client.cookies
    assert client.get("/users/me").status_code == 401


def test_registration_rejects_untrusted_origin(client):
    user_data = {
        "name": "Test User",
        "email": "evilorigin@example.com",
        "password": "StrongPass123",
    }

    response = client.post(
        "/users/",
        json=user_data,
        headers={"Origin": UNTRUSTED_ORIGIN},
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Untrusted request origin"

    # No account was created, so the same email can still register
    assert client.post("/users/", json=user_data).status_code == 201


def test_login_rejects_untrusted_origin(client):
    register_user(client, "evillogin@example.com")

    response = client.post(
        "/users/login",
        json={
            "email": "evillogin@example.com",
            "password": "StrongPass123",
        },
        headers={"Origin": UNTRUSTED_ORIGIN},
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Untrusted request origin"
    assert "set-cookie" not in response.headers
