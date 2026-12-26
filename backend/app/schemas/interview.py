
from datetime import datetime
from typing import Literal

from pydantic import field_validator, BaseModel, ConfigDict, Field


class InterviewCreate(BaseModel):
    role: str = Field(min_length=2, max_length=150)
    difficulty: Literal["Easy", "Medium", "Hard"]
    interview_type: Literal["Technical", "HR", "Behavioral", "Mixed"]
    resume_id: int | None = Field(default=None, gt=0)
    total_questions: int = Field(default=10, ge=1, le=50)

    @field_validator("role")
    @classmethod
    def reject_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("Must not be blank")
        return value


class InterviewResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    resume_id: int | None
    role: str
    difficulty: str
    interview_type: str
    status: str
    total_questions: int
    started_at: datetime | None
    completed_at: datetime | None
    created_at: datetime
