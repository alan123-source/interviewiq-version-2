def create_authenticated_user(client, email):
    client.post(
        "/users/",
        json={
            "name": "Resume Test User",
            "email": email,
            "password": "StrongPass123",
        },
    )

    login_response = client.post(
        "/users/token",
        data={
            "username": email,
            "password": "StrongPass123",
        },
    )

    token = login_response.json()["access_token"]

    return {
        "Authorization": f"Bearer {token}"
    }


def upload_test_pdf(client, headers, filename="resume.pdf"):
    return client.post(
        "/resumes/upload",
        headers=headers,
        files={
            "file": (
                filename,
                b"%PDF-1.4\nTest PDF content",
                "application/pdf",
            )
        },
    )


def test_resume_upload_success(client, tmp_path, monkeypatch):
    monkeypatch.setattr(
        "app.services.resume_service.UPLOAD_DIR",
        tmp_path,
    )

    headers = create_authenticated_user(
        client, "resume1@example.com"
    )

    response = upload_test_pdf(client, headers)

    assert response.status_code == 201
    assert response.json()["original_filename"] == "resume.pdf"
    assert response.json()["status"] == "uploaded"


def test_resume_upload_invalid_extension(client):
    headers = create_authenticated_user(
        client, "resume2@example.com"
    )

    response = client.post(
        "/resumes/upload",
        headers=headers,
        files={
            "file": (
                "resume.txt",
                b"Some text",
                "application/pdf",
            )
        },
    )

    assert response.status_code == 400


def test_resume_upload_invalid_content_type(client):
    headers = create_authenticated_user(
        client, "resume3@example.com"
    )

    response = client.post(
        "/resumes/upload",
        headers=headers,
        files={
            "file": (
                "resume.pdf",
                b"%PDF-1.4\nTest",
                "text/plain",
            )
        },
    )

    assert response.status_code == 400


def test_resume_upload_empty_file(client):
    headers = create_authenticated_user(
        client, "resume4@example.com"
    )

    response = client.post(
        "/resumes/upload",
        headers=headers,
        files={
            "file": (
                "resume.pdf",
                b"",
                "application/pdf",
            )
        },
    )

    assert response.status_code == 400


def test_resume_upload_exceeds_size_limit(client):
    headers = create_authenticated_user(
        client, "resume5@example.com"
    )

    response = client.post(
        "/resumes/upload",
        headers=headers,
        files={
            "file": (
                "large.pdf",
                b"%PDF-" + b"A" * (5 * 1024 * 1024),
                "application/pdf",
            )
        },
    )

    assert response.status_code == 413


def test_resume_list(client, tmp_path, monkeypatch):
    monkeypatch.setattr(
        "app.services.resume_service.UPLOAD_DIR",
        tmp_path,
    )

    headers = create_authenticated_user(
        client, "resume6@example.com"
    )

    upload_test_pdf(client, headers)

    response = client.get(
        "/resumes/",
        headers=headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 1


def test_get_resume(client, tmp_path, monkeypatch):
    monkeypatch.setattr(
        "app.services.resume_service.UPLOAD_DIR",
        tmp_path,
    )

    headers = create_authenticated_user(
        client, "resume7@example.com"
    )

    upload_response = upload_test_pdf(client, headers)
    resume_id = upload_response.json()["id"]

    response = client.get(
        f"/resumes/{resume_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == resume_id


def test_get_resume_not_found(client):
    headers = create_authenticated_user(
        client, "resume8@example.com"
    )

    response = client.get(
        "/resumes/999999",
        headers=headers,
    )

    assert response.status_code == 404


def test_resume_access_denied_for_another_user(
    client, tmp_path, monkeypatch
):
    monkeypatch.setattr(
        "app.services.resume_service.UPLOAD_DIR",
        tmp_path,
    )

    owner_headers = create_authenticated_user(
        client, "resumeowner@example.com"
    )

    other_headers = create_authenticated_user(
        client, "resumeother@example.com"
    )

    upload_response = upload_test_pdf(
        client, owner_headers
    )

    resume_id = upload_response.json()["id"]

    response = client.get(
        f"/resumes/{resume_id}",
        headers=other_headers,
    )

    assert response.status_code == 404


def test_resume_delete(client, tmp_path, monkeypatch):
    monkeypatch.setattr(
        "app.services.resume_service.UPLOAD_DIR",
        tmp_path,
    )

    headers = create_authenticated_user(
        client, "resumedelete@example.com"
    )

    upload_response = upload_test_pdf(client, headers)
    resume_id = upload_response.json()["id"]

    response = client.delete(
        f"/resumes/{resume_id}",
        headers=headers,
    )

    assert response.status_code == 204

    get_response = client.get(
        f"/resumes/{resume_id}",
        headers=headers,
    )

    assert get_response.status_code == 404
