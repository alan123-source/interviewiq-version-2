"""Profile editing, password change and skill gaps."""
from datetime import datetime, timedelta, timezone

import jwt
import pytest

from app.core.config import settings
from app.models.answer import Answer
from app.models.interview import Interview
from app.models.question import Question

PASSWORD = "password123"
NEW_PASSWORD = "newpassword456"
ORIGIN = {"Origin": "http://localhost:3000"}


def register(client, email="p@example.com"):
    user = client.post(
        "/users/",
        json={"name": "Test", "email": email, "password": PASSWORD},
        headers=ORIGIN,
    ).json()
    return user["id"]


def bearer(client, email="p@example.com", password=PASSWORD):
    token = client.post(
        "/users/token", data={"username": email, "password": password}
    ).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def change(client, headers, current=PASSWORD, new=NEW_PASSWORD):
    body = {"current_password": current, "new_password": new}
    return client.post("/users/me/password", json=body, headers=headers)


def test_update_name(client):
    register(client)
    headers = bearer(client)
    response = client.patch("/users/me", json={"name": "New Name"}, headers=headers)
    assert response.json()["name"] == "New Name"
    assert client.get("/users/me", headers=headers).json()["name"] == "New Name"
    assert client.patch("/users/me", json={"name": "  "}, headers=headers).status_code == 422


def test_profile_cannot_change_email_or_status(client):
    register(client)
    body = {"name": "Name", "email": "other@example.com", "is_active": False}
    response = client.patch("/users/me", json=body, headers=bearer(client))
    assert response.json()["email"] == "p@example.com"
    assert response.json()["is_active"] is True


def test_profile_requires_login(client):
    assert client.patch("/users/me", json={"name": "Name"}).status_code == 401
    assert change(client, {}).status_code == 401


def test_cookie_requests_require_csrf(client):
    register(client)
    client.post("/users/login", json={"email": "p@example.com", "password": PASSWORD}, headers=ORIGIN)
    assert client.patch("/users/me", json={"name": "Name"}, headers=ORIGIN).status_code == 403


def test_password_change_ends_other_sessions_only(client):
    register(client)
    other = bearer(client)
    client.post("/users/login", json={"email": "p@example.com", "password": PASSWORD}, headers=ORIGIN)
    token = client.get("/users/csrf").json()["csrf_token"]

    assert change(client, {**ORIGIN, "X-CSRF-Token": token}).status_code == 204

    # This browser received a new cookie; the other session ended
    assert client.get("/users/me").status_code == 200
    client.cookies.clear()
    assert client.get("/users/me", headers=other).status_code == 401
    old = client.post("/users/token", data={"username": "p@example.com", "password": PASSWORD})
    assert old.status_code == 401
    assert client.get("/users/me", headers=bearer(client, password=NEW_PASSWORD)).status_code == 200


@pytest.mark.parametrize("current,new,code", [
    ("wrong-password", NEW_PASSWORD, 400),
    (PASSWORD, PASSWORD, 400),
    (PASSWORD, "short", 422),
])
def test_rejected_password_change(client, current, new, code):
    register(client)
    headers = bearer(client)
    assert change(client, headers, current, new).status_code == code
    assert client.get("/users/me", headers=headers).status_code == 200


def test_password_guesses_are_limited(client):
    register(client)
    headers = bearer(client)
    codes = [change(client, headers, current="wrong-password").status_code for _ in range(6)]
    assert codes == [400] * 5 + [429]


def test_token_without_version_still_works(client):
    user_id = register(client)
    expires = datetime.now(timezone.utc) + timedelta(minutes=5)
    token = jwt.encode(
        {"sub": str(user_id), "exp": expires},
        settings.SECRET_KEY,
        algorithm=settings.JWT_ALGORITHM,
    )
    response = client.get("/users/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200


def add_interview(db, user_id, answers, status="completed"):
    interview = Interview(
        user_id=user_id, role="Dev", difficulty="Easy",
        interview_type="Technical", status=status, total_questions=len(answers),
    )
    db.add(interview)
    db.flush()

    for index, (topic, score, concepts) in enumerate(answers):
        question = Question(
            interview_id=interview.id, question=f"Question {index}",
            topic=topic, difficulty="Easy", order_index=index + 1,
        )
        db.add(question)
        db.flush()
        db.add(Answer(
            question_id=question.id, answer_text="answer",
            evaluation_status="evaluated", overall_score=score,
            evaluation={"missing_concepts": concepts},
        ))

    db.commit()


def test_skill_gaps_from_own_completed_interviews(client, db):
    user_id = register(client)
    other_id = register(client, "other@example.com")
    add_interview(db, user_id, [
        ("SQL", 30, ["Joins", "Indexes"]),
        ("sql", 50, ["Indexes"]),
        ("APIs", 90, []),
        (None, 60, []),
    ])
    add_interview(db, user_id, [("Unfinished", 10, [])], status="in_progress")
    add_interview(db, other_id, [("Private", 10, [])])

    result = client.get("/analytics/skill-gaps", headers=bearer(client)).json()

    assert result["target_score"] == 70
    assert [item["topic"] for item in result["skills"]] == ["SQL", "General", "APIs"]
    sql, general, apis = result["skills"]
    assert (sql["average_score"], sql["gap"], sql["priority"]) == (40, 30, "High")
    assert sql["missing_concepts"] == ["Indexes", "Joins"]
    assert general["priority"] == "Medium"
    assert (apis["gap"], apis["priority"]) == (0, "Strong")


def test_skill_gaps_empty_and_protected(client):
    assert client.get("/analytics/skill-gaps").status_code == 401
    register(client)
    response = client.get("/analytics/skill-gaps", headers=bearer(client))
    assert response.json()["skills"] == []
