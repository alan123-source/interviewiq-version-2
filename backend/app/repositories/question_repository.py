
from sqlalchemy.orm import Session

from app.models.question import Question


def create_question(
    db: Session,
    interview_id: int,
    question: str,
    difficulty: str,
    order_index: int,
    topic: str | None = None,
) -> Question:
    new_question = Question(
        interview_id=interview_id,
        question=question,
        topic=topic,
        difficulty=difficulty,
        order_index=order_index,
    )

    db.add(new_question)
    db.commit()
    db.refresh(new_question)

    return new_question


def create_questions(
    db: Session,
    interview_id: int,
    questions: list[dict],
) -> list[Question]:
    new_questions = [
        Question(
            interview_id=interview_id,
            question=item["question"],
            topic=item.get("topic"),
            difficulty=item["difficulty"],
            order_index=item["order_index"],
        )
        for item in questions
    ]

    db.add_all(new_questions)
    db.flush()

   

    return new_questions


def get_question_by_id(
    db: Session,
    question_id: int,
) -> Question | None:
    return (
        db.query(Question)
        .filter(Question.id == question_id)
        .first()
    )


def get_questions_by_interview(
    db: Session,
    interview_id: int,
) -> list[Question]:
    return (
        db.query(Question)
        .filter(Question.interview_id == interview_id)
        .order_by(Question.order_index.asc())
        .all()
    )


def update_question(
    db: Session,
    question: Question,
    question_text: str | None = None,
    topic: str | None = None,
    difficulty: str | None = None,
) -> Question:
    if question_text is not None:
        question.question = question_text

    if topic is not None:
        question.topic = topic

    if difficulty is not None:
        question.difficulty = difficulty

    db.commit()
    db.refresh(question)

    return question


def delete_question(
    db: Session,
    question: Question,
) -> None:
    db.delete(question)
    db.commit()
