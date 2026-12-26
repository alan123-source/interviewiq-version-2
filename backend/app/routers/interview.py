
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.rate_limit import limit_per_user
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.interview import InterviewCreate,InterviewResponse
from app.services import interview_service

router = APIRouter(
    prefix="/interviews",
    tags=["Interviews"],
)


@router.post(
    "/",
    status_code=status.HTTP_201_CREATED,
    dependencies=[limit_per_user("interview-create", 20)],
    response_model=InterviewResponse,
)
def create_interview(
    interview_data: InterviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return interview_service.create_user_interview(
        db=db,
        user_id=current_user.id,
        resume_id=interview_data.resume_id,
        role=interview_data.role,
        difficulty=interview_data.difficulty,
        interview_type=interview_data.interview_type,
        total_questions=interview_data.total_questions,
    )


@router.get("/",response_model=list[InterviewResponse],)
def get_my_interviews(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return interview_service.get_user_interviews(
        db=db,
        user_id=current_user.id,
    )


@router.get("/{interview_id}",response_model=InterviewResponse,)
def get_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return interview_service.get_user_interview(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )


@router.patch("/{interview_id}/start",response_model=InterviewResponse,)
def start_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return interview_service.start_user_interview(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )


@router.patch("/{interview_id}/complete",response_model=InterviewResponse,)
def complete_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return interview_service.complete_user_interview(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )


@router.delete("/{interview_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    interview_service.delete_user_interview(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )



@router.patch(
    "/{interview_id}/abandon",
    response_model=InterviewResponse,
)
def abandon_interview(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return interview_service.abandon_user_interview(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )
