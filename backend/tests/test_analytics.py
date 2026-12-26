from types import SimpleNamespace

from app.schemas.evaluation import (
    AnswerEvaluation,
    EvaluationCriterion,
)


def create_authenticated_user(client, email):
    client.post(
        "/users/",
        json={
            "name": "Analytics Test User",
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
        strengths=["Good understanding"],
        weaknesses=["Limited technical depth"],
        missing_concepts=["Advanced concepts"],
        suggestions=["Include practical examples"],
        improved_answer="A more detailed explanation with examples.",
    )

    monkeypatch.setattr(
        "app.services.answer_service.evaluate_interview_answer",
        lambda **kwargs: evaluation,
    )


def complete_interview(client, headers, interview_id, questions, monkeypatch):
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


def test_get_interview_analytics_success(client, monkeypatch):
    headers = create_authenticated_user(
        client, "analytics1@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    complete_interview(
        client, headers, interview_id, questions, monkeypatch
    )

    response = client.get(
        "/analytics/interviews",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    # Overall overview
    overview = data["overview"]

    assert overview["total_interviews"] == 1
    assert overview["completed_interviews"] == 1
    assert overview["average_score"] == 83.5
    assert overview["best_score"] == 83.5
    assert overview["total_evaluated_answers"] == 2

    # Score trends
    assert len(data["score_trends"]) == 1

    trend = data["score_trends"][0]

    assert trend["interview_id"] == interview_id
    assert trend["role"] == "Python Backend Developer"
    assert trend["average_score"] == 83.5
    assert trend["completed_at"] is not None

    # Topic performance
    topics = data["topic_performance"]

    assert len(topics) == 2
    assert topics[0]["average_score"] == 83.5
    assert topics[0]["evaluated_answers"] == 1

    topic_names = [item["topic"] for item in topics]

    assert "Python" in topic_names
    assert "Database" in topic_names

    # Criteria performance
    criteria = {
        item["criterion"]: item["average_score"]
        for item in data["criteria_performance"]
    }

    assert criteria == {
        "Correctness": 80.0,
        "Relevance": 90.0,
        "Technical Depth": 70.0,
        "Clarity": 100.0,
    }

    # Interview type performance
    assert data["interview_type_performance"] == [
        {
            "interview_type": "Technical",
            "average_score": 83.5,
            "completed_interviews": 1,
        }
    ]

    # Difficulty performance
    assert data["difficulty_performance"] == [
        {
            "difficulty": "Medium",
            "average_score": 83.5,
            "completed_interviews": 1,
        }
    ]


def test_empty_analytics_for_new_user(client):
    headers = create_authenticated_user(
        client, "analytics2@example.com"
    )

    response = client.get(
        "/analytics/interviews",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["overview"] == {
        "total_interviews": 0,
        "completed_interviews": 0,
        "average_score": 0.0,
        "best_score": 0.0,
        "total_evaluated_answers": 0,
    }

    assert data["score_trends"] == []
    assert data["topic_performance"] == []
    assert data["criteria_performance"] == []
    assert data["interview_type_performance"] == []
    assert data["difficulty_performance"] == []


def test_analytics_requires_authentication(client):
    response = client.get("/analytics/interviews")

    assert response.status_code in (401, 403)


def test_analytics_only_contains_current_users_data(
    client, monkeypatch
):
    owner_headers = create_authenticated_user(
        client, "analytics3@example.com"
    )

    other_headers = create_authenticated_user(
        client, "analytics4@example.com"
    )

    interview_id, questions = create_started_interview(
        client, owner_headers, monkeypatch
    )

    complete_interview(
        client,
        owner_headers,
        interview_id,
        questions,
        monkeypatch,
    )

    response = client.get(
        "/analytics/interviews",
        headers=other_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["overview"]["total_interviews"] == 0
    assert data["overview"]["completed_interviews"] == 0
    assert data["overview"]["total_evaluated_answers"] == 0

    assert data["score_trends"] == []
    assert data["topic_performance"] == []
    assert data["criteria_performance"] == []
    assert data["interview_type_performance"] == []
    assert data["difficulty_performance"] == []
