from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.interview_report import InterviewReportResponse
from app.services.interview_report_service import generate_interview_report


router = APIRouter(
    prefix="/interviews",
    tags=["Interview Reports"],
)


@router.get(
    "/{interview_id}/report",
    response_model=InterviewReportResponse,
)
def get_interview_report(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return generate_interview_report(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )