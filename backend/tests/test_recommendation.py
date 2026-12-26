from types import SimpleNamespace

from app.schemas.evaluation import (
    AnswerEvaluation,
    EvaluationCriterion,
)
from app.schemas.recommendation import (
    LearningRecommendation,
    RecommendationAIResponse,
)


def create_authenticated_user(client, email):
    client.post(
        "/users/",
        json={
            "name": "Recommendation Test User",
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


def mock_recommendations(monkeypatch):
    result = RecommendationAIResponse(
        recommendations=[
            LearningRecommendation(
                topic="Advanced Python",
                priority="High",
                reason="Improve technical depth in Python.",
                learning_objectives=[
                    "Understand decorators",
                    "Learn generators",
                ],
                suggested_exercises=[
                    "Build a decorator",
                    "Implement a generator",
                ],
            ),
            LearningRecommendation(
                topic="Database Optimization",
                priority="Medium",
                reason="Improve database knowledge.",
                learning_objectives=[
                    "Understand indexing",
                ],
                suggested_exercises=[
                    "Practice SQL query optimization",
                ],
            ),
        ],
        general_advice=[
            "Practice technical interview questions regularly.",
            "Explain concepts with practical examples.",
        ],
    )

    monkeypatch.setattr(
        "app.services.recommendation_service.generate_learning_recommendations",
        lambda **kwargs: result,
    )


def test_get_recommendations_success(client, monkeypatch):
    headers = create_authenticated_user(
        client, "recommendation1@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    complete_interview(
        client, headers, interview_id, questions, monkeypatch
    )

    mock_recommendations(monkeypatch)

    response = client.get(
        f"/interviews/{interview_id}/recommendations",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["interview_id"] == interview_id
    assert data["overall_score"] == 83.5
    assert len(data["recommendations"]) == 2

    assert data["recommendations"][0]["topic"] == "Advanced Python"
    assert data["recommendations"][0]["priority"] == "High"

    assert "Practice technical interview questions regularly." in (
        data["general_advice"]
    )


def test_recommendations_unavailable_for_incomplete_interview(
    client, monkeypatch
):
    headers = create_authenticated_user(
        client, "recommendation2@example.com"
    )

    interview_id, _ = create_started_interview(
        client, headers, monkeypatch
    )

    response = client.get(
        f"/interviews/{interview_id}/recommendations",
        headers=headers,
    )

    assert response.status_code == 400
    assert response.json()["detail"] == (
        "Recommendations are available only for completed interviews"
    )


def test_recommendations_for_nonexistent_interview(client):
    headers = create_authenticated_user(
        client, "recommendation3@example.com"
    )

    response = client.get(
        "/interviews/999999/recommendations",
        headers=headers,
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Interview not found"


def test_user_cannot_access_another_users_recommendations(
    client, monkeypatch
):
    owner_headers = create_authenticated_user(
        client, "recommendation4@example.com"
    )

    other_headers = create_authenticated_user(
        client, "recommendation5@example.com"
    )

    interview_id, questions = create_started_interview(
        client, owner_headers, monkeypatch
    )

    complete_interview(
        client, owner_headers, interview_id, questions, monkeypatch
    )

    response = client.get(
        f"/interviews/{interview_id}/recommendations",
        headers=other_headers,
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Interview not found"
