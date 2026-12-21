
from pydantic import BaseModel, Field


class EvaluationCriterion(BaseModel):
    score: float = Field(ge=0, le=100)
    feedback: str = Field(min_length=5)


class AnswerEvaluation(BaseModel):
    correctness: EvaluationCriterion
    relevance: EvaluationCriterion
    technical_depth: EvaluationCriterion
    clarity: EvaluationCriterion

    strengths: list[str]
    weaknesses: list[str]
    missing_concepts: list[str]
    suggestions: list[str]

    improved_answer: str = Field(min_length=10)
