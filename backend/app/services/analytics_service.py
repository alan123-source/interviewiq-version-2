
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import interview_repository
from app.repositories import answer_repository
from app.models.interview import Interview


def get_user_interview_analytics(
    db: Session,
    user_id: int,
) -> dict:

    # Fetch the user's interviews and evaluated answers.
    completed_interviews = (
        interview_repository.get_completed_interviews_by_user(
            db, user_id
        )
    )

    evaluated_answers = (
        interview_repository.get_evaluated_answers_by_user(
            db, user_id
        )
    )

    all_interviews = interview_repository.get_interviews_by_user(
        db, user_id
    )

    # Calculate overall metrics.
    scores = [
        float(answer.overall_score)
        for answer in evaluated_answers
        if answer.overall_score is not None
    ]

    average_score = (
        round(sum(scores) / len(scores), 2)
        if scores else 0.0
    )

    best_score = round(max(scores), 2) if scores else 0.0

    overview = {
        "total_interviews": len(all_interviews),
        "completed_interviews": len(completed_interviews),
        "average_score": average_score,
        "best_score": best_score,
        "total_evaluated_answers": len(scores),
    }

    # Calculate average score for each interview.
    interview_scores = {}

    for answer in evaluated_answers:
        interview = answer.question.interview
        interview_scores.setdefault(interview.id, []).append(
            float(answer.overall_score)
        )

    score_trends = []

    for interview in completed_interviews:
        interview_answer_scores = interview_scores.get(
            interview.id, []
        )

        if not interview_answer_scores:
            continue

        score_trends.append({
            "interview_id": interview.id,
            "role": interview.role,
            "completed_at": interview.completed_at,
            "average_score": round(
                sum(interview_answer_scores)
                / len(interview_answer_scores),
                2,
            ),
        })

    # Calculate performance by technical topic.
    topic_scores = {}

    for answer in evaluated_answers:
        topic = answer.question.topic or "General"

        topic_scores.setdefault(topic, []).append(
            float(answer.overall_score)
        )

    topic_performance = []

    for topic, topic_score_list in topic_scores.items():
        topic_performance.append({
            "topic": topic,
            "average_score": round(
                sum(topic_score_list) / len(topic_score_list),
                2,
            ),
            "evaluated_answers": len(topic_score_list),
        })

    topic_performance.sort(
        key=lambda item: item["average_score"],
        reverse=True,
    )

    # Calculate performance by evaluation criterion.
    criteria_scores = {
        "correctness": [],
        "relevance": [],
        "technical_depth": [],
        "clarity": [],
    }

    for answer in evaluated_answers:
        evaluation = answer.evaluation or {}

        for criterion in criteria_scores:
            criterion_data = evaluation.get(criterion, {})

            if isinstance(criterion_data, dict):
                score = criterion_data.get("score")

                if score is not None:
                    criteria_scores[criterion].append(float(score))

    criteria_performance = []

    for criterion, criterion_score_list in criteria_scores.items():
        if criterion_score_list:
            criteria_performance.append({
                "criterion": criterion.replace("_", " ").title(),
                "average_score": round(
                    sum(criterion_score_list)
                    / len(criterion_score_list),
                    2,
                ),
            })

    # Calculate performance by interview type.
    type_scores = {}

    for interview in completed_interviews:
        interview_answer_scores = interview_scores.get(
            interview.id, []
        )

        if not interview_answer_scores:
            continue

        interview_type = interview.interview_type

        type_scores.setdefault(interview_type, []).append(
            sum(interview_answer_scores)
            / len(interview_answer_scores)
        )

    interview_type_performance = []

    for interview_type, values in type_scores.items():
        interview_type_performance.append({
            "interview_type": interview_type,
            "average_score": round(
                sum(values) / len(values), 2
            ),
            "completed_interviews": len(values),
        })

    # Calculate performance by difficulty.
    difficulty_scores = {}

    for interview in completed_interviews:
        interview_answer_scores = interview_scores.get(
            interview.id, []
        )

        if not interview_answer_scores:
            continue

        difficulty = interview.difficulty

        difficulty_scores.setdefault(difficulty, []).append(
            sum(interview_answer_scores)
            / len(interview_answer_scores)
        )

    difficulty_performance = []

    for difficulty, values in difficulty_scores.items():
        difficulty_performance.append({
            "difficulty": difficulty,
            "average_score": round(
                sum(values) / len(values), 2
            ),
            "completed_interviews": len(values),
        })

    return {
        "overview": overview,
        "score_trends": score_trends,
        "topic_performance": topic_performance,
        "criteria_performance": criteria_performance,
        "interview_type_performance": interview_type_performance,
        "difficulty_performance": difficulty_performance,
    }
