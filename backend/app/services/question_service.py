
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import interview_repository, question_repository


def create_interview_questions(
    db: Session,
    user_id: int,
    interview_id: int,
    questions: list[dict],
):
    # Verify interview ownership
    interview = interview_repository.get_interview_by_id(
        db=db,
        interview_id=interview_id,
    )

    if interview is None or interview.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    if interview.status != "created":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Questions can only be added to created interviews",
        )

    if not questions:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one question is required",
        )

    # Save generated questions
    saved_questions = question_repository.create_questions(
        db=db,
        interview_id=interview_id,
        questions=questions,
    )

    # Update total question count
    interview.total_questions = len(saved_questions)
    

    return saved_questions


def get_interview_questions(
    db: Session,
    user_id: int,
    interview_id: int,
):
    interview = interview_repository.get_interview_by_id(
        db=db,
        interview_id=interview_id,
    )

    if interview is None or interview.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    return question_repository.get_questions_by_interview(
        db=db,
        interview_id=interview_id,
    )


def get_user_question(
    db: Session,
    user_id: int,
    question_id: int,
):
    question = question_repository.get_question_by_id(
        db=db,
        question_id=question_id,
    )

    if (
        question is None
        or question.interview is None
        or question.interview.user_id != user_id
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found",
        )

    return question



def delete_user_question(
    db: Session,
    user_id: int,
    question_id: int,
):
    try:
        question = get_user_question(
            db=db,
            user_id=user_id,
            question_id=question_id,
        )

        interview = question.interview
        # Lock the interview so that it cannot change while we decide
        db.refresh(interview, with_for_update=True)

        if interview.status != "created" or interview.started_at is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Questions can only be deleted before an interview starts",
            )

        if len(question_repository.get_questions_by_interview(
            db=db,
            interview_id=interview.id,
        )) <= 1:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An interview must keep at least one question",
            )

        db.delete(question)
        db.flush()

        remaining_questions = question_repository.get_questions_by_interview(
            db=db,
            interview_id=interview.id,
        )

        interview.total_questions = len(remaining_questions)

        db.commit()
        db.refresh(interview)

    except Exception:
        db.rollback()
        raise

