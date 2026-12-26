from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.rate_limit import limit_per_user
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.recommendation import RecommendationResponse
from app.services.recommendation_service import (
    get_interview_recommendations,
)


router = APIRouter(
    prefix="/interviews",
    tags=["Learning Recommendations"],
)


@router.get(
    "/{interview_id}/recommendations",
    dependencies=[limit_per_user("recommendations", 30)],
    response_model=RecommendationResponse,
)
def get_recommendations(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_interview_recommendations(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )