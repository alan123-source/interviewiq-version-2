
from datetime import datetime

from sqlalchemy.orm import Session

from app.models.interview import Interview

from app.models.answer import Answer
from app.models.question import Question


def create_interview(
    db: Session,
    user_id: int,
    resume_id: int | None,
    role: str,
    difficulty: str,
    interview_type: str,
    total_questions: int = 0,
) -> Interview:
    interview = Interview(
        user_id=user_id,
        resume_id=resume_id,
        role=role,
        difficulty=difficulty,
        interview_type=interview_type,
        status="created",
        total_questions=total_questions,
    )

    db.add(interview)
    db.flush()
  

    return interview


def get_interview_by_id(
    db: Session,
    interview_id: int,
) -> Interview | None:
    return (
        db.query(Interview)
        .filter(Interview.id == interview_id)
        .first()
    )


def get_interviews_by_user(
    db: Session,
    user_id: int,
) -> list[Interview]:
    return (
        db.query(Interview)
        .filter(Interview.user_id == user_id)
        .order_by(Interview.created_at.desc())
        .all()
    )


def update_interview_status(
    db: Session,
    interview: Interview,
    status: str,
    started_at: datetime | None = None,
    completed_at: datetime | None = None,
) -> Interview:
    interview.status = status

    if started_at is not None:
        interview.started_at = started_at

    if completed_at is not None:
        interview.completed_at = completed_at

    db.commit()
    db.refresh(interview)

    return interview


def delete_interview(
    db: Session,
    interview: Interview,
) -> None:
    db.delete(interview)
    db.commit()


def get_completed_interviews_by_user(
    db: Session,
    user_id: int,
) -> list[Interview]:
    return (
        db.query(Interview)
        .filter(
            Interview.user_id == user_id,
            Interview.status == "completed",
        )
        .order_by(Interview.completed_at.asc())
        .all()
    )


def get_evaluated_answers_by_user(
    db: Session,
    user_id: int,
) -> list[Answer]:
    return (
        db.query(Answer)
        .join(Answer.question)
        .join(Question.interview)
        .filter(
            Interview.user_id == user_id,
            Interview.status == "completed",
            Answer.evaluation_status == "evaluated",
            Answer.overall_score.isnot(None),
        )
        .order_by(
            Interview.completed_at.asc(),
            Question.order_index.asc(),
        )
        .all()
    )