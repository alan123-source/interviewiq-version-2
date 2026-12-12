
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.question import QuestionResponse
from app.services import question_service

router = APIRouter(
    prefix="/interviews",
    tags=["Interview Questions"],
)


@router.get(
    "/{interview_id}/questions",
    response_model=list[QuestionResponse],
)
def get_interview_questions(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return question_service.get_interview_questions(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )


@router.delete(
    "/questions/{question_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question_service.delete_user_question(
        db=db,
        user_id=current_user.id,
        question_id=question_id,
    )



@router.get(
    "/questions/{question_id}",
    response_model=QuestionResponse,
)
def get_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return question_service.get_user_question(
        db=db,
        user_id=current_user.id,
        question_id=question_id,
    )
