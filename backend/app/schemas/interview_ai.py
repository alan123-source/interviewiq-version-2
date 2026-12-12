
from pydantic import BaseModel, Field


class GeneratedQuestion(BaseModel):
    question: str = Field(min_length=5)
    topic: str | None = None
    difficulty: str


class InterviewQuestionSet(BaseModel):
    questions: list[GeneratedQuestion]
