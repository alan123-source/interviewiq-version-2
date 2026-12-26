"""Regression tests for the Milestone 2 security and integrity fixes."""
from datetime import datetime, timedelta, timezone

import pytest

from app.core.config import Settings
from app.models.answer import Answer
from app.models.interview import Interview
from app.schemas.evaluation import AnswerEvaluation
from app.schemas.interview_ai import InterviewQuestionSet
from app.services import answer_service, interview_service, resume_service

PASSWORD = "password123"
CRITERION = {"score": 80, "feedback": "Good answer"}
EVALUATION = AnswerEvaluation(
    correctness=CRITERION,
    relevance=CRITERION,
    technical_depth=CRITERION,
    clarity=CRITERION,
    strengths=[],
    weaknesses=[],
    missing_concepts=[],
    suggestions=[],
    improved_answer="A better sample answer",
)


@pytest.fixture(autouse=True)
def fake_ai(monkeypatch):
    def questions(**kwargs):
        return InterviewQuestionSet(questions=[
            {"question": f"Question number {i}", "difficulty": "Easy"}
            for i in range(kwargs["total_questions"])
        ])

    monkeypatch.setattr(interview_service, "generate_interview_questions", questions)
    monkeypatch.setattr(
        answer_service, "evaluate_interview_answer", lambda **kwargs: EVALUATION
    )


def register(client, email):
    user = client.post(
        "/users/", json={"name": "Test", "email": email, "password": PASSWORD}
    ).json()
    token = client.post(
        "/users/token", data={"username": email, "password": PASSWORD}
    ).json()["access_token"]
    return user["id"], {"Authorization": f"Bearer {token}"}


def make_interview(client, headers, total=2):
    interview_id = client.post(
        "/interviews/",
        json={
            "role": "Developer",
            "difficulty": "Easy",
            "interview_type": "HR",
            "total_questions": total,
        },
        headers=headers,
    ).json()["id"]
    questions = client.get(
        f"/interviews/{interview_id}/questions", headers=headers
    ).json()
    return interview_id, [question["id"] for question in questions]


def make_answer(client, headers):
    interview_id, question_ids = make_interview(client, headers)
    client.patch(f"/interviews/{interview_id}/start", headers=headers)
    url = f"/answers/interviews/{interview_id}/questions/{question_ids[0]}"
    answer = client.post(url, json={"answer_text": "My answer"}, headers=headers)
    return answer.json()["id"], url


def test_user_record_requires_login(client):
    user_id, _ = register(client, "a@example.com")
    client.cookies.clear()
    assert client.get(f"/users/{user_id}").status_code == 401


def test_user_can_read_only_own_record(client):
    first_id, _ = register(client, "a@example.com")
    second_id, headers = register(client, "b@example.com")
    assert client.get(f"/users/{second_id}", headers=headers).status_code == 200
    assert client.get(f"/users/{first_id}", headers=headers).status_code == 404


def test_questions_deletable_only_before_start(client):
    _, headers = register(client, "a@example.com")
    interview_id, (first, second) = make_interview(client, headers)

    deleted = client.delete(f"/interviews/questions/{first}", headers=headers)
    assert deleted.status_code == 204
    # The last question must stay
    last = client.delete(f"/interviews/questions/{second}", headers=headers)
    assert last.status_code == 409

    interview_id, question_ids = make_interview(client, headers)
    client.patch(f"/interviews/{interview_id}/start", headers=headers)
    url = f"/interviews/questions/{question_ids[0]}"
    assert client.delete(url, headers=headers).status_code == 409


@pytest.mark.parametrize("state", ["completed", "abandoned"])
def test_questions_protected_after_close(client, db, state):
    _, headers = register(client, "a@example.com")
    interview_id, question_ids = make_interview(client, headers)
    db.get(Interview, interview_id).status = state
    db.commit()
    url = f"/interviews/questions/{question_ids[0]}"
    assert client.delete(url, headers=headers).status_code == 409


def test_blank_values_are_rejected(client):
    _, headers = register(client, "a@example.com")
    interview_id, question_ids = make_interview(client, headers)
    client.patch(f"/interviews/{interview_id}/start", headers=headers)
    url = f"/answers/interviews/{interview_id}/questions/{question_ids[0]}"
    assert client.post(url, json={"answer_text": "  \n "}, headers=headers).status_code == 422

    role = {"role": "   ", "difficulty": "Easy", "interview_type": "HR"}
    assert client.post("/interviews/", json=role, headers=headers).status_code == 422

    user = {"name": "   ", "email": "c@example.com", "password": PASSWORD}
    assert client.post("/users/", json=user).status_code == 422


def test_malformed_token_email_is_401(client):
    data = {"username": "not-an-email", "password": PASSWORD}
    assert client.post("/users/token", data=data).status_code == 401


@pytest.mark.parametrize("path", ["/users/login", "/users/token"])
def test_failed_logins_are_limited(client, path):
    def attempt():
        if path == "/users/login":
            return client.post(path, json={"email": "a@example.com", "password": "wrong"})
        return client.post(path, data={"username": "a@example.com", "password": "wrong"})

    assert [attempt().status_code for _ in range(10)] == [401] * 10
    blocked = attempt()
    assert blocked.status_code == 429
    assert int(blocked.headers["Retry-After"]) > 0


def test_successful_login_resets_failures(client):
    register(client, "a@example.com")
    good = {"email": "a@example.com", "password": PASSWORD}
    bad = {"email": "a@example.com", "password": "wrong"}
    for _ in range(2):
        for _ in range(9):
            assert client.post("/users/login", json=bad).status_code == 401
        assert client.post("/users/login", json=good).status_code == 200


def test_registration_is_limited(client):
    codes = [
        client.post(
            "/users/",
            json={"name": "Test", "email": f"u{i}@example.com", "password": PASSWORD},
        ).status_code
        for i in range(11)
    ]
    assert codes == [201] * 10 + [429]


def test_ai_requests_are_limited_per_user(client):
    _, first = register(client, "a@example.com")
    _, second = register(client, "b@example.com")
    body = {"role": "Dev", "difficulty": "Easy", "interview_type": "HR", "total_questions": 1}

    def create(headers):
        return client.post("/interviews/", json=body, headers=headers).status_code

    assert [create(first) for _ in range(21)] == [201] * 20 + [429]
    assert create(second) == 201


def set_evaluating(db, answer_id, age):
    answer = db.get(Answer, answer_id)
    answer.evaluation_status = "evaluating"
    answer.updated_at = datetime.now(timezone.utc) - age
    db.commit()


def test_recent_evaluation_blocks_retry_and_edit(client, db):
    _, headers = register(client, "a@example.com")
    answer_id, submit_url = make_answer(client, headers)
    set_evaluating(db, answer_id, timedelta(seconds=10))

    assert client.post(f"/answers/{answer_id}/evaluate", headers=headers).status_code == 409
    edit = client.post(submit_url, json={"answer_text": "New"}, headers=headers)
    assert edit.status_code == 409


def test_stuck_evaluation_can_be_retried(client, db):
    _, headers = register(client, "a@example.com")
    answer_id, _ = make_answer(client, headers)
    set_evaluating(db, answer_id, timedelta(hours=1))

    response = client.post(f"/answers/{answer_id}/evaluate", headers=headers)
    assert response.status_code == 200
    assert response.json()["evaluation_status"] == "evaluated"


def test_failed_evaluation_is_marked_and_retryable(client, db, monkeypatch):
    _, headers = register(client, "a@example.com")
    answer_id, _ = make_answer(client, headers)

    def fail(**kwargs):
        raise RuntimeError("AI is down")

    monkeypatch.setattr(answer_service, "evaluate_interview_answer", fail)
    assert client.post(f"/answers/{answer_id}/evaluate", headers=headers).status_code == 502
    db.expire_all()
    assert db.get(Answer, answer_id).evaluation_status == "failed"


def test_superseded_evaluation_is_discarded(client, db, monkeypatch):
    _, headers = register(client, "a@example.com")
    answer_id, _ = make_answer(client, headers)

    def slow(**kwargs):
        answer = db.get(Answer, answer_id)
        answer.answer_text = "Edited while evaluating"
        answer.evaluation_status = "pending"
        db.commit()
        return EVALUATION

    monkeypatch.setattr(answer_service, "evaluate_interview_answer", slow)
    assert client.post(f"/answers/{answer_id}/evaluate", headers=headers).status_code == 409
    db.expire_all()
    answer = db.get(Answer, answer_id)
    assert answer.evaluation_status == "pending"
    assert answer.evaluation is None


def upload(client, headers, name, content=b"%PDF-1.4 test"):
    files = {"file": (name, content, "application/pdf")}
    return client.post("/resumes/upload", files=files, headers=headers)


def test_long_filename_is_rejected_without_orphan(client, monkeypatch, tmp_path):
    monkeypatch.setattr(resume_service, "UPLOAD_DIR", tmp_path)
    _, headers = register(client, "a@example.com")
    assert upload(client, headers, "a" * 300 + ".pdf").status_code == 400
    assert list(tmp_path.iterdir()) == []


def test_file_removed_when_saving_record_fails(client, monkeypatch, tmp_path):
    monkeypatch.setattr(resume_service, "UPLOAD_DIR", tmp_path)

    def fail(**kwargs):
        raise RuntimeError("database down")

    monkeypatch.setattr(resume_service.resume_repository, "create_resume", fail)
    _, headers = register(client, "a@example.com")
    with pytest.raises(RuntimeError):
        upload(client, headers, "cv.pdf")
    assert list(tmp_path.iterdir()) == []


def test_pdf_page_limit(client, monkeypatch, tmp_path):
    monkeypatch.setattr(resume_service, "UPLOAD_DIR", tmp_path)

    class LongPdf:
        def __init__(self, path):
            self.pages = [None] * 31

    monkeypatch.setattr(resume_service, "PdfReader", LongPdf)
    _, headers = register(client, "a@example.com")
    resume_id = upload(client, headers, "cv.pdf").json()["id"]
    response = client.post(f"/resumes/{resume_id}/extract", headers=headers)
    assert response.status_code == 422
    assert "30 pages" in response.json()["detail"]


def test_security_headers(client):
    headers = client.get("/").headers
    assert headers["X-Content-Type-Options"] == "nosniff"
    assert headers["X-Frame-Options"] == "DENY"


def test_debug_is_off_by_default():
    assert Settings.model_fields["DEBUG"].default is False
