"""Interview list paging and filtering, and query counts."""
from datetime import datetime, timedelta, timezone

import pytest
from sqlalchemy import event

from app.models.answer import Answer
from app.models.interview import Interview
from app.models.question import Question

EVALUATION = {
    name: {"score": 70}
    for name in ("correctness", "relevance", "technical_depth", "clarity")
}


@pytest.fixture
def account(client):
    user = {"name": "Test", "email": "list@example.com", "password": "password123"}
    user_id = client.post("/users/", json=user).json()["id"]
    token = client.post(
        "/users/token", data={"username": user["email"], "password": user["password"]}
    ).json()["access_token"]
    return user_id, {"Authorization": f"Bearer {token}"}


def add(db, user_id, count, status="completed", answers=0):
    start = datetime(2026, 1, 1, tzinfo=timezone.utc)
    interviews = []

    for index in range(count):
        interview = Interview(
            user_id=user_id, role=f"{status} {index}", difficulty="Easy",
            interview_type="HR", status=status, total_questions=answers,
            created_at=start + timedelta(days=index),
        )
        db.add(interview)
        db.flush()
        interviews.append(interview.id)

        for order in range(answers):
            question = Question(
                interview_id=interview.id, question="Q", topic="T",
                difficulty="Easy", order_index=order + 1,
            )
            db.add(question)
            db.flush()
            db.add(Answer(
                question_id=question.id, answer_text="a",
                evaluation_status="evaluated", overall_score=70,
                evaluation=EVALUATION,
            ))

    db.commit()
    # Forget loaded objects, so that query counts match a new request
    db.expunge_all()
    return interviews


def roles(client, headers, query=""):
    response = client.get(f"/interviews/{query}", headers=headers)
    assert response.status_code == 200
    return [item["role"] for item in response.json()]


def test_pages_are_newest_first_and_do_not_overlap(client, db, account):
    user_id, headers = account
    add(db, user_id, 5)
    first = roles(client, headers, "?limit=2")
    second = roles(client, headers, "?limit=2&offset=2")
    assert first == ["completed 4", "completed 3"]
    assert second == ["completed 2", "completed 1"]
    assert roles(client, headers, "?sort=oldest&limit=1") == ["completed 0"]


def test_filters(client, db, account):
    user_id, headers = account
    add(db, user_id, 2)
    add(db, user_id, 1, status="created")
    assert roles(client, headers, "?status=created") == ["created 0"]
    assert len(roles(client, headers, "?interview_type=HR")) == 3
    assert roles(client, headers, "?interview_type=Technical") == []


def test_list_is_capped(client, db, account):
    user_id, headers = account
    add(db, user_id, 105)
    assert len(roles(client, headers)) == 100


@pytest.mark.parametrize("query", [
    "?limit=0", "?limit=500", "?offset=-1", "?sort=random", "?status=unknown",
])
def test_invalid_parameters(client, account, query):
    assert client.get(f"/interviews/{query}", headers=account[1]).status_code == 422


def count_queries(client, db, headers, path):
    statements = []
    engine = db.get_bind().engine
    listener = lambda *args: args[2].startswith("SELECT") and statements.append(1)
    db.expunge_all()  # no cached rows: count like a fresh request
    event.listen(engine, "before_cursor_execute", listener)
    try:
        assert client.get(path, headers=headers).status_code == 200
    finally:
        event.remove(engine, "before_cursor_execute", listener)
    return len(statements)


@pytest.mark.parametrize("path", ["/analytics/interviews", "/analytics/skill-gaps"])
def test_query_count_does_not_grow_with_data(client, db, account, path):
    user_id, headers = account
    add(db, user_id, 1, answers=2)
    small = count_queries(client, db, headers, path)
    add(db, user_id, 8, answers=4)
    assert count_queries(client, db, headers, path) == small


def test_report_queries_do_not_grow_with_answers(client, db, account):
    user_id, headers = account
    [short] = add(db, user_id, 1, answers=1)
    [long] = add(db, user_id, 1, answers=8)
    paths = [f"/interviews/{item}/report" for item in (short, long)]
    first, second = (count_queries(client, db, headers, path) for path in paths)
    assert first == second
