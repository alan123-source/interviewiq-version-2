from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.interview import Interview
from app.services.interview_report_service import generate_interview_report
from app.services.recommendation_ai_service import (
    generate_learning_recommendations,
)


def get_interview_recommendations(
    db: Session,
    user_id: int,
    interview_id: int,
):
    # 1. Verify interview ownership and completion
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

    if interview.status != "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Recommendations are available only for completed interviews",
        )

    # 2. Retrieve the interview report
    report = generate_interview_report(
        db=db,
        user_id=user_id,
        interview_id=interview_id,
    )

    # 3. Generate personalized recommendations
    recommendations = generate_learning_recommendations(
        role=report["role"],
        difficulty=report["difficulty"],
        overall_score=report["average_score"],
        criteria_averages=report["criteria_averages"],
        missing_concepts=report["missing_concepts"],
        weaknesses=report["weaknesses"],
        suggestions=report["suggestions"],
    )

    # 4. Return the API response
    return {
        "interview_id": interview.id,
        "overall_score": report["average_score"],
        "recommendations": [
            item.model_dump()
            for item in recommendations.recommendations
        ],
        "general_advice": recommendations.general_advice,
    }