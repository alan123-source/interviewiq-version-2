from types import SimpleNamespace

from app.schemas.evaluation import (
    AnswerEvaluation,
    EvaluationCriterion,
)


def create_authenticated_user(client, email):
    client.post(
        "/users/",
        json={
            "name": "Answer Test User",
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
                topic="Database",
                difficulty="Medium",
            ),
        ]
    )

    monkeypatch.setattr(
        "app.services.interview_service.generate_interview_questions",
        lambda **kwargs: generated_questions,
    )


def create_started_interview(client, headers, monkeypatch):
    mock_question_generation(monkeypatch)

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


def submit_test_answer(client, headers, interview_id, question_id):
    return client.post(
        f"/answers/interviews/{interview_id}/questions/{question_id}",
        headers=headers,
        json={
            "answer_text": "Python decorators modify functions using wrappers."
        },
    )


def test_submit_answer_success(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer1@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    response = submit_test_answer(
        client,
        headers,
        interview_id,
        questions[0]["id"],
    )

    assert response.status_code == 201
    assert response.json()["evaluation_status"] == "pending"
    assert response.json()["answer_text"] == (
        "Python decorators modify functions using wrappers."
    )


def test_update_existing_answer(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer2@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    question_id = questions[0]["id"]

    first_response = submit_test_answer(
        client, headers, interview_id, question_id
    )

    second_response = client.post(
        f"/answers/interviews/{interview_id}/questions/{question_id}",
        headers=headers,
        json={
            "answer_text": "Updated answer with more technical details."
        },
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 201
    assert second_response.json()["id"] == first_response.json()["id"]
    assert second_response.json()["answer_text"] == (
        "Updated answer with more technical details."
    )


def test_submit_answer_to_invalid_question(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer3@example.com"
    )

    interview_id, _ = create_started_interview(
        client, headers, monkeypatch
    )

    response = submit_test_answer(
        client, headers, interview_id, 999999
    )

    assert response.status_code == 404


def test_get_answer_success(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer4@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    submit_response = submit_test_answer(
        client, headers, interview_id, questions[0]["id"]
    )

    answer_id = submit_response.json()["id"]

    response = client.get(
        f"/answers/{answer_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["id"] == answer_id


def test_get_answers_for_interview(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer5@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    for question in questions:
        submit_test_answer(
            client, headers, interview_id, question["id"]
        )

    response = client.get(
        f"/answers/interviews/{interview_id}",
        headers=headers,
    )

    assert response.status_code == 200
    assert len(response.json()) == 2


def test_get_interview_progress(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer6@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    submit_test_answer(
        client, headers, interview_id, questions[0]["id"]
    )

    response = client.get(
        f"/answers/interviews/{interview_id}/progress",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_questions"] == 2
    assert data["answered_questions"] == 1
    assert data["evaluated_questions"] == 0
    assert data["remaining_questions"] == 1
    assert data["progress_percentage"] == 50


def test_evaluate_answer_success(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer7@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    submit_response = submit_test_answer(
        client, headers, interview_id, questions[0]["id"]
    )

    answer_id = submit_response.json()["id"]

    mock_evaluation(monkeypatch)

    response = client.post(
        f"/answers/{answer_id}/evaluate",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["evaluation_status"] == "evaluated"
    assert data["overall_score"] == 83.5
    assert data["evaluation"]["correctness"]["score"] == 80


def test_evaluation_failure(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer8@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    submit_response = submit_test_answer(
        client, headers, interview_id, questions[0]["id"]
    )

    answer_id = submit_response.json()["id"]

    def fail_evaluation(**kwargs):
        raise RuntimeError("Simulated AI failure")

    monkeypatch.setattr(
        "app.services.answer_service.evaluate_interview_answer",
        fail_evaluation,
    )

    response = client.post(
        f"/answers/{answer_id}/evaluate",
        headers=headers,
    )

    assert response.status_code == 502
    assert response.json()["detail"] == (
        "Answer evaluation failed. You can retry evaluation."
    )


def test_cannot_evaluate_answer_twice(client, monkeypatch):
    headers = create_authenticated_user(
        client, "answer9@example.com"
    )

    interview_id, questions = create_started_interview(
        client, headers, monkeypatch
    )

    submit_response = submit_test_answer(
        client, headers, interview_id, questions[0]["id"]
    )

    answer_id = submit_response.json()["id"]

    mock_evaluation(monkeypatch)

    first_response = client.post(
        f"/answers/{answer_id}/evaluate",
        headers=headers,
    )

    second_response = client.post(
        f"/answers/{answer_id}/evaluate",
        headers=headers,
    )

    assert first_response.status_code == 200
    assert second_response.status_code == 409
