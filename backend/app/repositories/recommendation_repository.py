from sqlalchemy.orm import Session

from app.models.recommendation import InterviewRecommendation


def get_by_interview(
    db: Session,
    interview_id: int,
) -> InterviewRecommendation | None:
    return db.get(InterviewRecommendation, interview_id)


def create(db: Session, interview_id: int, data: dict) -> None:
    db.add(InterviewRecommendation(interview_id=interview_id, data=data))
    db.commit()
