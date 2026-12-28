
from sqlalchemy.orm import Session, joinedload

from app.models.answer import Answer
from datetime import datetime, timezone
from sqlalchemy import func


def create_answer(
    db: Session,
    question_id: int,
    answer_text: str,
) -> Answer:
    new_answer = Answer(
        question_id=question_id,
        answer_text=answer_text,
        evaluation_status="pending",
    )

    db.add(new_answer)
    db.flush()

    return new_answer


def get_answer_by_id(
    db: Session,
    answer_id: int,
) -> Answer | None:
    return (
        db.query(Answer)
        .filter(Answer.id == answer_id)
        .first()
    )

def get_answer_by_id_for_update(
    db: Session,
    answer_id: int,
) -> Answer | None:
    return (
        db.query(Answer)
        .filter(Answer.id == answer_id)
        .with_for_update()
        .first()
    )

def get_answer_by_question_id(
    db: Session,
    question_id: int,
) -> Answer | None:
    return (
        db.query(Answer)
        .filter(Answer.question_id == question_id)
        .first()
    )



def update_answer(
    db: Session,
    answer: Answer,
    answer_text: str,
) -> Answer:
    answer.answer_text = answer_text
    answer.overall_score = None
    answer.evaluation = None
    answer.evaluation_status = "pending"
    answer.evaluated_at = None

    db.flush()

    return answer


def save_answer_evaluation(
    db: Session,
    answer: Answer,
    evaluation: dict,
    overall_score: float,
) -> Answer:
    

    answer.evaluation = evaluation
    answer.overall_score = overall_score
    answer.evaluation_status = "evaluated"
    answer.evaluated_at = datetime.now(timezone.utc)

    db.flush()

    return answer

def get_answers_by_interview(
    db: Session,
    interview_id: int,
) -> list[Answer]:
    return (
        db.query(Answer)
        .options(joinedload(Answer.question))
        .join(Answer.question)
        .filter(
            Answer.question.has(
                interview_id=interview_id
            )
        )
        .order_by(Answer.submitted_at.asc())
        .all()
    )


def count_answers_by_interview(
    db: Session,
    interview_id: int,
) -> int:
    return (
        db.query(func.count(Answer.id))
        .join(Answer.question)
        .filter(
            Answer.question.has(
                interview_id=interview_id
            )
        )
        .scalar()
        or 0
    )


def count_evaluated_answers_by_interview(
    db: Session,
    interview_id: int,
) -> int:
    return (
        db.query(func.count(Answer.id))
        .join(Answer.question)
        .filter(
            Answer.question.has(
                interview_id=interview_id
            ),
            Answer.evaluation_status == "evaluated",
        )
        .scalar()
        or 0
    )

def get_answer_by_question_id_for_update(
    db: Session,
    question_id: int,
) -> Answer | None:
    return (
        db.query(Answer)
        .filter(Answer.question_id == question_id)
        .with_for_update()
        .first()
    )

def get_interview_evaluation_summary(
    db: Session,
    interview_id: int,
) -> dict:
    result = (
        db.query(
            func.avg(Answer.overall_score),
            func.count(Answer.id),
        )
        .join(Answer.question)
        .filter(
            Answer.question.has(interview_id=interview_id),
            Answer.evaluation_status == "evaluated",
        )
        .one()
    )

    return {
        "average_score": (
            round(float(result[0]), 2)
            if result[0] is not None
            else 0.0
        ),
        "evaluated_answers": result[1],
    }