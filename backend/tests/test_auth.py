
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


def test_user_login_success(client):
    client.post(
        "/users/",
        json={
            "name": "Login User",
            "email": "loginuser@example.com",
            "password": "StrongPass123",
        },
    )

    response = client.post(
        "/users/login",
        json={
            "email": "loginuser@example.com",
            "password": "StrongPass123",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"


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

    login_response = client.post(
        "/users/login",
        json={
            "email": "profileuser@example.com",
            "password": "StrongPass123",
        },
    )

    token = login_response.json()["access_token"]

    response = client.get(
        "/users/me",
        headers={
            "Authorization": f"Bearer {token}",
        },
    )

    assert response.status_code == 200
    assert response.json()["email"] == "profileuser@example.com"
