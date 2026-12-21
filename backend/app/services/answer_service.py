
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.interview import Interview
from app.models.question import Question
from app.repositories import answer_repository
from app.services.evaluation_ai_service import evaluate_interview_answer



def submit_user_answer(
    db: Session,
    user_id: int,
    interview_id: int,
    question_id: int,
    answer_text: str,
):
    try:
        # 1. Verify interview ownership
        interview = (
            db.query(Interview)
            .filter(
                Interview.id == interview_id,
                Interview.user_id == user_id,
            )
            .first()
        )

        if interview is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Interview not found",
            )

        # 2. Check interview status
        if interview.status != "in_progress":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Interview is not currently in progress",
            )

        # 3. Verify question belongs to this interview
        question = (
            db.query(Question)
            .filter(
                Question.id == question_id,
                Question.interview_id == interview_id,
            ).with_for_update()
            .first()
        )

        if question is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Question not found",
            )

        # 4. Check for an existing answer
        existing_answer = answer_repository.get_answer_by_question_id_for_update(
            db=db,
            question_id=question_id,
        )

        if (existing_answer and existing_answer.evaluation_status=="evaluating"):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Answer evaluation is currently in progress"
            )

        if existing_answer:
            answer = answer_repository.update_answer(
                db=db,
                answer=existing_answer,
                answer_text=answer_text,
            )
        else:
            answer = answer_repository.create_answer(
                db=db,
                question_id=question_id,
                answer_text=answer_text,
            )

        db.commit()
        db.refresh(answer)

        return answer

    except HTTPException:
        db.rollback()
        raise
    except Exception:
        db.rollback()
        raise


def get_user_answer(
    db: Session,
    user_id: int,
    answer_id: int,
):
    answer = answer_repository.get_answer_by_id(
        db=db,
        answer_id=answer_id,
    )

    if answer is None or answer.question.interview.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer not found",
        )

    return answer


def get_user_interview_answers(
    db: Session,
    user_id: int,
    interview_id: int,
):
    interview = (
        db.query(Interview)
        .filter(
            Interview.id == interview_id,
            Interview.user_id == user_id,
        )
        .first()
    )

    if interview is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    return answer_repository.get_answers_by_interview(
        db=db,
        interview_id=interview_id,
    )



def get_interview_progress(
    db: Session,
    user_id: int,
    interview_id: int,
):
    interview = (
        db.query(Interview)
        .filter(
            Interview.id == interview_id,
            Interview.user_id == user_id,
        )
        .first()
    )

    if interview is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Interview not found",
        )

    answered_count = answer_repository.count_answers_by_interview(
        db=db,
        interview_id=interview_id,
    )

    evaluated_count = (
        answer_repository.count_evaluated_answers_by_interview(
            db=db,
            interview_id=interview_id,
        )
    )

    total_questions = interview.total_questions

    return {
        "total_questions": total_questions,
        "answered_questions": answered_count,
        "evaluated_questions": evaluated_count,
        "remaining_questions": max(0, total_questions - answered_count),
        "progress_percentage": (
            round(answered_count / total_questions * 100, 2)
            if total_questions > 0
            else 0
        ),
    }



def evaluate_user_answer(
    db: Session,
    user_id: int,
    answer_id: int,
):
    answer = answer_repository.get_answer_by_id_for_update(
        db=db,
        answer_id=answer_id,
    )

    if answer is None or answer.question.interview.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer not found",
        )

        
    if answer.evaluation_status=="evaluating":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Answer evaluation is already in progress",
        )

    if answer.evaluation_status=="evaluated":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Answer has already been evaluated",
        )

    interview = answer.question.interview

    if interview.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Interview is not currently in progress",
        )

    try:
        answer.evaluation_status = "evaluating"
        db.commit()

        evaluation = evaluate_interview_answer(
            question=answer.question.question,
            answer=answer.answer_text,
            role=interview.role,
            difficulty=interview.difficulty,
        )

        evaluation_data = evaluation.model_dump()

        overall_score = (
            evaluation.correctness.score * 0.40
            + evaluation.relevance.score * 0.25
            + evaluation.technical_depth.score * 0.20
            + evaluation.clarity.score * 0.15
        )

        answer_repository.save_answer_evaluation(
            db=db,
            answer=answer,
            evaluation=evaluation_data,
            overall_score=round(overall_score, 2),
        )

        db.commit()
        db.refresh(answer)

        return answer

    except Exception:
        db.rollback()

        failed_answer = answer_repository.get_answer_by_id(
            db=db,
            answer_id=answer_id,
        )

        if failed_answer is not None:
            failed_answer.evaluation_status = "failed"
            db.commit()

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Answer evaluation failed. You can retry evaluation.",
        )
