
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class QuestionCreate(BaseModel):
    question: str = Field(min_length=5)
    topic: str | None = None
    difficulty: str
    order_index: int = Field(ge=1)


class QuestionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    interview_id: int
    question: str
    topic: str | None
    difficulty: str
    order_index: int
    created_at: datetime
