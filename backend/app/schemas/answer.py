from datetime import datetime

from pydantic import field_validator, BaseModel, ConfigDict, Field


class AnswerSubmit(BaseModel):
    answer_text: str = Field(min_length=1, max_length=10000)

    @field_validator("answer_text")
    @classmethod
    def reject_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Must not be blank")
        return value


class AnswerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    question_id: int
    answer_text: str
    overall_score: float | None
    evaluation: dict | None
    evaluation_status: str
    submitted_at: datetime
    evaluated_at: datetime | None
    created_at: datetime
    updated_at: datetime


class InterviewProgressResponse(BaseModel):
    total_questions: int
    answered_questions: int
    evaluated_questions: int
    remaining_questions: int
    progress_percentage: float