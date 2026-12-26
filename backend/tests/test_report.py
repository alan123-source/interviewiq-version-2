from types import SimpleNamespace

from app.models.interview import Interview
from app.schemas.evaluation import (
    AnswerEvaluation,
    EvaluationCriterion,
)


def create_authenticated_user(client, email):
    client.post(
        "/users/",
        json={
            "name": "Report Test User",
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

    return {
        "Authorization": f"Bearer {response.json()['access_token']}"
    }


def create_started_interview(client, headers, monkeypatch):
    generated_questions = SimpleNamespace(
        questions=[
            SimpleNamespace(
                question="Explain Python decorators.",
                topic="Python",
                difficulty="Medium",
            ),
            SimpleNamespace(
                question="Explain database indexing.",
                topic="Database",
                difficulty="Medium",
            ),
        ]
    )

    monkeypatch.setattr(
        "app.services.interview_service.generate_interview_questions",
        lambda **kwargs: generated_questions,
    )

    response = client.post(
        "/interviews/",
        headers=headers,
        json={
            "role": "Python Backend Developer",
            "difficulty": "Medium",
            "interview_type": "Technical",
            "total_questions": 2,
        },
    )

    assert response.status_code == 201

    interview_id = response.json()["id"]

    start_response = client.patch(
        f"/interviews/{interview_id}/start",
        headers=headers,
    )
    assert start_response.status_code == 200

    questions_response = client.get(
        f"/interviews/{interview_id}/questions",
        headers=headers,
    )
    assert questions_response.status_code == 200

    return interview_id, questions_response.json()


def mock_evaluation(monkeypatch):
    evaluation = AnswerEvaluation(
        correctness=EvaluationCriterion(
            score=80,
            feedback="Mostly correct technical explanation.",
        ),
        relevance=EvaluationCriterion(
            score=90,
            feedback="Answer is highly relevant.",
        ),
        technical_depth=EvaluationCriterion(
            score=70,
            feedback="Could explain more technical details.",
        ),
        clarity=EvaluationCriterion(
            score=100,
            feedback="Very clear and structured explanation.",
        ),
        strengths=["Good understanding", "Clear explanation"],
        weaknesses=["Limited technical depth"],
        missing_concepts=["Advanced concepts"],
        suggestions=["Include practical examples"],
        improved_answer="A more detailed explanation with examples.",
    )

    monkeypatch.setattr(
        "app.services.answer_service.evaluate_interview_answer",
        lambda **kwargs: evaluation,
    )


def complete_interview_with_evaluated_answers(
    client, headers, interview_id, questions, monkeypatch
):
    mock_evaluation(monkeypatch)

    for question in questions:
        submit_response = client.post(
            f"/answers/interviews/{interview_id}/questions/{question['id']}",
            headers=headers,
            json={
                "answer_text": (
                    "This is a detailed technical answer "
                    "with a practical explanation."
                ),
            },
        )
        assert submit_response.status_code == 201

        evaluate_response = client.post(
            f"/answers/{submit_response.json()['id']}/evaluate",
            headers=headers,
        )
        assert evaluate_response.status_code == 200

    complete_response = client.patch(
        f"/interviews/{interview_id}/complete",
        headers=headers,
    )
    assert complete_response.status_code == 200


def test_generate_interview_report_success(client, monkeypatch):
    headers = create_authenticated_user(
        client, "report1@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    complete_interview_with_evaluated_answers(
        client, headers, interview_id, questions, monkeypatch
    )

    response = client.get(
        f"/interviews/{interview_id}/report",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["interview_id"] == interview_id
    assert data["role"] == "Python Backend Developer"
    assert data["status"] == "completed"
    assert data["total_questions"] == 2
    assert data["answered_questions"] == 2
    assert data["evaluated_questions"] == 2

    assert data["average_score"] == 83.5

    assert data["criteria_averages"] == {
        "correctness": 80.0,
        "relevance": 90.0,
        "technical_depth": 70.0,
        "clarity": 100.0,
    }

    assert len(data["question_results"]) == 2
    assert "Good understanding" in data["strengths"]
    assert "Limited technical depth" in data["weaknesses"]


def test_report_unavailable_for_incomplete_interview(
    client, monkeypatch
):
    headers = create_authenticated_user(
        client, "report2@example.com"
    )

    interview_id, _ = create_started_interview(
        client, headers, monkeypatch
    )

    response = client.get(
        f"/interviews/{interview_id}/report",
        headers=headers,
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Report is available only for completed interviews"
    )


def test_report_requires_all_answers_evaluated(
    client, db, monkeypatch
):
    headers = create_authenticated_user(
        client, "report3@example.com"
    )

    interview_id, _ = create_started_interview(
        client, headers, monkeypatch
    )

    # Mark as completed to test the report's evaluation validation.
    db.query(Interview).filter(
        Interview.id == interview_id
    ).update({"status": "completed"})

    db.commit()

    response = client.get(
        f"/interviews/{interview_id}/report",
        headers=headers,
    )

    assert response.status_code == 409
    assert response.json()["detail"] == (
        "All answers must be evaluated before generating the report"
    )


def test_report_for_nonexistent_interview(client):
    headers = create_authenticated_user(
        client, "report4@example.com"
    )

    response = client.get(
        "/interviews/999999/report",
        headers=headers,
    )

    assert response.status_code == 404


def test_user_cannot_access_another_users_report(
    client, monkeypatch
):
    owner_headers = create_authenticated_user(
        client, "report5@example.com"
    )

    other_headers = create_authenticated_user(
        client, "report6@example.com"
    )

    interview_id, questions = create_started_interview(
        client, owner_headers, monkeypatch
    )

    complete_interview_with_evaluated_answers(
        client,
        owner_headers,
        interview_id,
        questions,
        monkeypatch,
    )

    response = client.get(
        f"/interviews/{interview_id}/report",
        headers=other_headers,
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Interview not found"
