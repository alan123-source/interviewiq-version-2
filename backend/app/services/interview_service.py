
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories import (
    interview_repository, resume_repository,answer_repository
)
from app.services.question_service import create_interview_questions
from app.services.interview_ai_service import generate_interview_questions




def create_user_interview(
    db: Session,
    user_id: int,
    resume_id: int | None,
    role: str,
    difficulty: str,
    interview_type: str,
    total_questions: int = 10,
):
    try:
        resume_text = None

        # Validate resume ownership and processing
        if resume_id is not None:
            resume = resume_repository.get_resume_by_id(
                db=db,
                resume_id=resume_id,
            )

            if resume is None or resume.user_id != user_id:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Resume not found",
                )

            resume_text = resume.extracted_text

            if not resume_text:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Extract resume text before generating interview questions",
                )

        # Return the database connection to the pool while the AI works
        db.commit()

        # Generate questions using Gemini
        generated_data = generate_interview_questions(
            role=role,
            difficulty=difficulty,
            interview_type=interview_type,
            total_questions=total_questions,
            resume_text=resume_text,
        )

        # The resume may have been deleted in the meantime
        if resume_id is not None and resume_repository.get_resume_by_id(
            db=db,
            resume_id=resume_id,
        ) is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Resume not found",
            )

        # Create interview without committing
        interview = interview_repository.create_interview(
            db=db,
            user_id=user_id,
            resume_id=resume_id,
            role=role,
            difficulty=difficulty,
            interview_type=interview_type,
            total_questions=total_questions,
        )

        # Prepare questions
        questions_data = [
            {
                "question": item.question,
                "topic": item.topic,
                "difficulty": item.difficulty,
                "order_index": index,
            }
            for index, item in enumerate(
                generated_data.questions,
                start=1,
            )
        ]

        # Save questions without committing
        create_interview_questions(
            db=db,
            user_id=user_id,
            interview_id=interview.id,
            questions=questions_data,
        )

        # Commit interview and questions together
        db.commit()
        db.refresh(interview)

        return interview

    except Exception:
        db.rollback()
        raise




def get_user_interview(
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

    return interview


def get_user_interviews(
    db: Session,
    user_id: int,
    **filters,
):
    return interview_repository.get_interviews_by_user(
        db=db,
        user_id=user_id,
        **filters,
    )


def start_user_interview(
    db: Session,
    user_id: int,
    interview_id: int,
):
    interview = get_user_interview(
        db=db,
        user_id=user_id,
        interview_id=interview_id,
    )

    if interview.status != "created":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only created interviews can be started",
        )

    return interview_repository.update_interview_status(
        db=db,
        interview=interview,
        status="in_progress",
        started_at=datetime.now(timezone.utc),
    )


def complete_user_interview(
    db: Session,
    user_id: int,
    interview_id: int,
):
    interview = get_user_interview(
        db=db,
        user_id=user_id,
        interview_id=interview_id,
    )

    if interview.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only in-progress interviews can be completed",
        )

    # Check submitted answers
    answered_count = answer_repository.count_answers_by_interview(
        db=db,
        interview_id=interview_id,
    )

    # Check evaluated answers
    evaluated_count = (
        answer_repository.count_evaluated_answers_by_interview(
            db=db,
            interview_id=interview_id,
        )
    )

    if answered_count < interview.total_questions:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Answer all interview questions before completing the interview",
        )

    if evaluated_count < interview.total_questions:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="All answers must be evaluated before completing the interview",
        )

    return interview_repository.update_interview_status(
        db=db,
        interview=interview,
        status="completed",
        completed_at=datetime.now(timezone.utc),
    )


def delete_user_interview(
    db: Session,
    user_id: int,
    interview_id: int,
):
    interview = get_user_interview(
        db=db,
        user_id=user_id,
        interview_id=interview_id,
    )

    interview_repository.delete_interview(
        db=db,
        interview=interview,
    )



def abandon_user_interview(
    db: Session,
    user_id: int,
    interview_id: int,
):
    interview = get_user_interview(
        db=db,
        user_id=user_id,
        interview_id=interview_id,
    )

    if interview.status not in ["created", "in_progress"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This interview cannot be abandoned",
        )

    return interview_repository.update_interview_status(
        db=db,
        interview=interview,
        status="abandoned",
    )
