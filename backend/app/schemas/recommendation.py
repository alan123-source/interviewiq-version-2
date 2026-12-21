from typing import Literal

from pydantic import BaseModel, Field


class LearningRecommendation(BaseModel):
    topic: str = Field(min_length=2)
    priority: Literal["High", "Medium", "Low"]
    reason: str
    learning_objectives: list[str]
    suggested_exercises: list[str]


class RecommendationAIResponse(BaseModel):
    recommendations: list[LearningRecommendation]
    general_advice: list[str]


class RecommendationResponse(BaseModel):
    interview_id: int
    overall_score: float
    recommendations: list[LearningRecommendation]
    general_advice: list[str]