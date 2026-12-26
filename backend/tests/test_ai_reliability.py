"""Gemini failures, stored recommendations and error handling."""
import logging
from types import SimpleNamespace

import httpx
import pytest
from fastapi import HTTPException
from google.genai import errors
from pydantic import ValidationError

from app.core.config import Settings
from app.models.answer import Answer
from app.models.interview import Interview
from app.models.recommendation import InterviewRecommendation
from app.models.resume import Resume
from app.services import (
    ai_client,
    interview_service,
    recommendation_ai_service,
    resume_service,
)

PASSWORD = "password123"
ORIGIN = {"Origin": "http://localhost:3000"}
NO_ADVICE = '{"recommendations": [], "general_advice": ["Keep practising"]}'


class FakeGemini:
    """Stands in for the SDK client, so the real error handling runs."""

    def __init__(self, outcome):
        self.outcome = outcome
        self.calls = 0
        self.models = self

    def generate_content(self, **kwargs):
        self.calls += 1
        if isinstance(self.outcome, Exception):
            raise self.outcome
        return SimpleNamespace(text=self.outcome)


@pytest.fixture
def gemini(monkeypatch):
    def use(outcome):
        fake = FakeGemini(outcome)
        monkeypatch.setattr(ai_client, "get_client", lambda: fake)
        return fake

    return use


def api_error(code):
    return errors.APIError(code, {"error": {"message": "secret detail"}})


FAILURES = [
    (httpx.ReadTimeout("slow"), 504),
    (api_error(429), 503),
    (api_error(503), 503),
    (api_error(500), 502),
    (RuntimeError("boom"), 502),
    ("", 502),
    ("not json", 502),
    ('{"wrong": 1}', 502),
]


@pytest.mark.parametrize("outcome,status_code", FAILURES)
def test_ai_failures_map_to_status_codes(gemini, outcome, status_code):
    gemini(outcome)
    with pytest.raises(HTTPException) as caught:
        recommendation_ai_service.generate_learning_recommendations(
            role="Dev", difficulty="Easy", overall_score=50,
            criteria_averages={}, missing_concepts=[], weaknesses=[], suggestions=[],
        )
    assert caught.value.status_code == status_code
    assert "secret detail" not in caught.value.detail


def test_ai_failure_logs_no_candidate_data(gemini, caplog):
    gemini(api_error(500))
    with pytest.raises(HTTPException):
        recommendation_ai_service.generate_learning_recommendations(
            role="PRIVATE-ROLE", difficulty="Easy", overall_score=50,
            criteria_averages={}, missing_concepts=[], weaknesses=[], suggestions=[],
        )
    assert "status 500" in caplog.text
    assert "PRIVATE-ROLE" not in caplog.text
    assert "secret detail" not in caplog.text


def test_client_has_timeout_and_retry_limit():
    ai_client.get_client.cache_clear()
    options = ai_client.get_client()._api_client._http_options
    assert options.timeout == 60_000
    assert options.retry_options.attempts == 2


def test_stale_window_must_exceed_ai_timeout():
    with pytest.raises(ValidationError):
        Settings(AI_TIMEOUT_SECONDS=200, AI_MAX_ATTEMPTS=2)


@pytest.fixture
def headers(client):
    user = {"name": "Test", "email": "ai@example.com", "password": PASSWORD}
    client.post("/users/", json=user)
    token = client.post(
        "/users/token", data={"username": user["email"], "password": PASSWORD}
    ).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def completed_interview(client, db, headers):
    user_id = client.get("/users/me", headers=headers).json()["id"]
    interview = Interview(
        user_id=user_id, role="Dev", difficulty="Easy",
        interview_type="HR", status="completed", total_questions=0,
    )
    db.add(interview)
    db.commit()
    return interview.id


def test_recommendations_are_generated_once(client, db, headers, gemini):
    interview_id = completed_interview(client, db, headers)
    url = f"/interviews/{interview_id}/recommendations"
    fake = gemini(NO_ADVICE)

    # More views than the generation limit allows
    responses = [client.get(url, headers=headers) for _ in range(35)]

    assert {response.status_code for response in responses} == {200}
    assert responses[0].json() == responses[-1].json()
    assert fake.calls == 1


def test_failed_recommendations_are_not_stored(client, db, headers, gemini):
    interview_id = completed_interview(client, db, headers)
    url = f"/interviews/{interview_id}/recommendations"

    gemini(api_error(500))
    assert client.get(url, headers=headers).status_code == 502
    assert db.get(InterviewRecommendation, interview_id) is None

    gemini(NO_ADVICE)
    assert client.get(url, headers=headers).status_code == 200


def test_deleting_interview_removes_recommendations(client, db, headers, gemini):
    interview_id = completed_interview(client, db, headers)
    gemini(NO_ADVICE)
    client.get(f"/interviews/{interview_id}/recommendations", headers=headers)

    deleted = client.delete(f"/interviews/{interview_id}", headers=headers)

    assert deleted.status_code == 204
    db.expire_all()
    assert db.get(InterviewRecommendation, interview_id) is None


def test_failed_question_generation_saves_nothing(client, headers, gemini):
    gemini(httpx.ReadTimeout("slow"))
    body = {"role": "Dev", "difficulty": "Easy", "interview_type": "HR"}
    assert client.post("/interviews/", json=body, headers=headers).status_code == 504
    assert client.get("/interviews/", headers=headers).json() == []


def test_failed_resume_parse_keeps_extracted_resume(client, db, headers, gemini):
    user_id = client.get("/users/me", headers=headers).json()["id"]
    resume = Resume(
        user_id=user_id, original_filename="cv.pdf", file_path="unused",
        extracted_text="Python developer", status="processed",
    )
    db.add(resume)
    db.commit()
    resume_id = resume.id

    gemini(api_error(429))
    response = client.post(f"/resumes/{resume_id}/parse", headers=headers)

    assert response.status_code == 503
    db.expire_all()
    assert db.get(Resume, resume_id).status == "processed"


def test_unexpected_error_is_safe_and_traceable(client, headers, monkeypatch, caplog):
    def fail(**kwargs):
        raise RuntimeError("internal secret")

    monkeypatch.setattr(interview_service, "get_user_interviews", fail)

    with caplog.at_level(logging.INFO, logger="app"):
        response = client.get("/interviews/", headers={**headers, **ORIGIN})

    assert response.status_code == 500
    assert "internal secret" not in response.text
    assert response.headers["X-Request-ID"]
    # The frontend must still be able to read the error
    assert response.headers["Access-Control-Allow-Origin"] == ORIGIN["Origin"]
    assert "Unhandled error" in caplog.text
