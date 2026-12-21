from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.interview import Interview
from app.repositories import answer_repository


def generate_interview_report(
    db: Session,
    user_id: int,
    interview_id: int,
):
    # 1. Verify interview ownership
    interview = (
        db.query(Interview)
        .filter(
            Interview.id == interview_id,
            Interview.user_id == user_id,
        )
        .first()
    )

    if interview is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    # 2. Report only completed interviews
    if interview.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Report is available only for completed interviews",
        )

    # 3. Retrieve evaluated answers
    answers = answer_repository.get_answers_by_interview(
        db=db,
        interview_id=interview_id,
    )

    evaluated_answers = [
        answer for answer in answers
        if answer.evaluation_status == "evaluated"
        and answer.evaluation is not None
    ]

    if len(evaluated_answers) != interview.total_questions:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="All answers must be evaluated before generating the report",
        )

    # 4. Calculate criterion averages
    criteria = [
        "correctness",
        "relevance",
        "technical_depth",
        "clarity",
    ]

    criteria_averages = {}

    for criterion in criteria:
        scores = [
            answer.evaluation[criterion]["score"]
            for answer in evaluated_answers
            if criterion in answer.evaluation
        ]

        criteria_averages[criterion] = (
            round(sum(scores) / len(scores), 2)
            if scores
            else 0.0
        )

    # 5. Aggregate AI feedback
    strengths = []
    weaknesses = []
    missing_concepts = []
    suggestions = []

    for answer in evaluated_answers:
        evaluation = answer.evaluation

        strengths.extend(evaluation.get("strengths", []))
        weaknesses.extend(evaluation.get("weaknesses", []))
        missing_concepts.extend(
            evaluation.get("missing_concepts", [])
        )
        suggestions.extend(evaluation.get("suggestions", []))

    # Remove duplicate feedback while preserving order
    strengths = list(dict.fromkeys(strengths))
    weaknesses = list(dict.fromkeys(weaknesses))
    missing_concepts = list(dict.fromkeys(missing_concepts))
    suggestions = list(dict.fromkeys(suggestions))

    # 6. Prepare question-wise results
    question_results = []

    for answer in evaluated_answers:
        question_results.append({
            "question_id": answer.question_id,
            "question": answer.question.question,
            "answer_id": answer.id,
            "answer_text": answer.answer_text,
            "overall_score": float(answer.overall_score),
            "evaluation": answer.evaluation,
        })

    # 7. Get overall interview score
    summary = answer_repository.get_interview_evaluation_summary(
        db=db,
        interview_id=interview_id,
    )

    return {
        "interview_id": interview.id,
        "role": interview.role,
        "difficulty": interview.difficulty,
        "interview_type": interview.interview_type,
        "status": interview.status,
        "total_questions": interview.total_questions,
        "answered_questions": len(answers),
        "evaluated_questions": len(evaluated_answers),
        "average_score": summary["average_score"],
        "criteria_averages": criteria_averages,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "missing_concepts": missing_concepts,
        "suggestions": suggestions,
        "question_results": question_results,
    }