from types import SimpleNamespace


def create_authenticated_user(client, email):
    client.post(
        "/users/",
        json={
            "name": "Interview Test User",
            "email": email,
            "password": "StrongPass123",
        },
    )

    response = client.post(
        "/users/token",
        data={
            "username": email,
            "password": "StrongPass123",
        },
    )

    token = response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}"
    }


def mock_question_generation(monkeypatch):
    generated_questions = SimpleNamespace(
        questions=[
            SimpleNamespace(
                question="Explain Python decorators.",
                topic="Python",
                difficulty="Medium",
            ),
            SimpleNamespace(
                question="Explain database indexing.",
                topic="Database Management",
                difficulty="Medium",
            ),
        ]
    )

    monkeypatch.setattr(
        "app.services.interview_service.generate_interview_questions",
        lambda **kwargs: generated_questions,
    )


def create_test_interview(client, headers, monkeypatch):
    mock_question_generation(monkeypatch)

    return client.post(
        "/interviews/",
        headers=headers,
        json={
            "role": "Python Backend Developer",
            "difficulty": "Medium",
            "interview_type": "Technical",
            "total_questions": 2,
        },
    )


def test_create_interview_success(client, monkeypatch):
    headers = create_authenticated_user(
        client, "interview1@example.com"
    )

    response = create_test_interview(
        client, headers, monkeypatch
    )

    assert response.status_code == 201

    data = response.json()

    assert data["role"] == "Python Backend Developer"
    assert data["status"] == "created"
    assert data["total_questions"] == 2


def test_list_interviews(client, monkeypatch):
    headers = create_authenticated_user(
        client, "interview2@example.com"
    )

    create_test_interview(client, headers, monkeypatch)

    response = client.get(
        "/interviews/",
        headers=headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_interview(client, monkeypatch):
    headers = create_authenticated_user(
        client, "interview3@example.com"
    )

    create_response = create_test_interview(
        client, headers, monkeypatch
    )

    interview_id = create_response.json()["id"]

    response = client.get(
        f"/interviews/{interview_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == interview_id


def test_get_nonexistent_interview(client):
    headers = create_authenticated_user(
        client, "interview4@example.com"
    )

    response = client.get(
        "/interviews/999999",
        headers=headers,
    )

    assert response.status_code == 404


def test_interview_access_denied_for_another_user(
    client, monkeypatch
):
    owner_headers = create_authenticated_user(
        client, "interviewowner@example.com"
    )

    other_headers = create_authenticated_user(
        client, "interviewother@example.com"
    )

    create_response = create_test_interview(
        client, owner_headers, monkeypatch
    )

    interview_id = create_response.json()["id"]

    response = client.get(
        f"/interviews/{interview_id}",
        headers=other_headers,
    )

    assert response.status_code == 404


def test_start_interview(client, monkeypatch):
    headers = create_authenticated_user(
        client, "interview6@example.com"
    )

    create_response = create_test_interview(
        client, headers, monkeypatch
    )

    interview_id = create_response.json()["id"]

    response = client.patch(
        f"/interviews/{interview_id}/start",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "in_progress"


def test_cannot_start_interview_twice(client, monkeypatch):
    headers = create_authenticated_user(
        client, "interview7@example.com"
    )

    create_response = create_test_interview(
        client, headers, monkeypatch
    )

    interview_id = create_response.json()["id"]

    client.patch(
        f"/interviews/{interview_id}/start",
        headers=headers,
    )

    response = client.patch(
        f"/interviews/{interview_id}/start",
        headers=headers,
    )

    assert response.status_code == 400


def test_cannot_complete_interview_without_answers(
    client, monkeypatch
):
    headers = create_authenticated_user(
        client, "interview8@example.com"
    )

    create_response = create_test_interview(
        client, headers, monkeypatch
    )

    interview_id = create_response.json()["id"]

    client.patch(
        f"/interviews/{interview_id}/start",
        headers=headers,
    )

    response = client.patch(
        f"/interviews/{interview_id}/complete",
        headers=headers,
    )

    assert response.status_code == 409


def test_abandon_interview(client, monkeypatch):
    headers = create_authenticated_user(
        client, "interview9@example.com"
    )

    create_response = create_test_interview(
        client, headers, monkeypatch
    )

    interview_id = create_response.json()["id"]

    response = client.patch(
        f"/interviews/{interview_id}/abandon",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["status"] == "abandoned"


def test_delete_interview(client, monkeypatch):
    headers = create_authenticated_user(
        client, "interview10@example.com"
    )

    create_response = create_test_interview(
        client, headers, monkeypatch
    )

    interview_id = create_response.json()["id"]

    response = client.delete(
        f"/interviews/{interview_id}",
        headers=headers,
    )

    assert response.status_code == 204

    get_response = client.get(
        f"/interviews/{interview_id}",
        headers=headers,
    )

    assert get_response.status_code == 404
