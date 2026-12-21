
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.analytics import InterviewAnalyticsResponse
from app.services.analytics_service import get_user_interview_analytics


router = APIRouter(
    prefix="/analytics",
    tags=["Interview Analytics"],
)


@router.get(
    "/interviews",
    response_model=InterviewAnalyticsResponse,
)
def get_interview_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_interview_analytics(
        db=db,
        user_id=current_user.id,
    )
