from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.rate_limit import limit_per_user
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.answer import (
    AnswerSubmit, AnswerResponse,InterviewProgressResponse
)
from app.services import answer_service


router = APIRouter(
    prefix="/answers",
    tags=["Answers"],
)


@router.post(
    "/interviews/{interview_id}/questions/{question_id}",
    response_model=AnswerResponse,
    status_code=status.HTTP_201_CREATED,
)
def submit_answer(
    interview_id: int,
    question_id: int,
    payload: AnswerSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return answer_service.submit_user_answer(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
        question_id=question_id,
        answer_text=payload.answer_text,
    )


@router.get(
    "/{answer_id}",
    response_model=AnswerResponse,
)
def get_answer(
    answer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return answer_service.get_user_answer(
        db=db,
        user_id=current_user.id,
        answer_id=answer_id,
    )

@router.get(
    "/interviews/{interview_id}",
    response_model=list[AnswerResponse],
)
def get_interview_answers(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return answer_service.get_user_interview_answers(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )

@router.post(
    "/{answer_id}/evaluate",
    dependencies=[limit_per_user("answer-evaluate", 200)],
    response_model=AnswerResponse,
)
def evaluate_answer(
    answer_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return answer_service.evaluate_user_answer(
        db=db,
        user_id=current_user.id,
        answer_id=answer_id,
    )

@router.get(
    "/interviews/{interview_id}/progress",
    response_model=InterviewProgressResponse,
)
def get_interview_progress(
    interview_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return answer_service.get_interview_progress(
        db=db,
        user_id=current_user.id,
        interview_id=interview_id,
    )