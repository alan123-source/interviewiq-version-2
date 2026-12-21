
from datetime import datetime

from pydantic import BaseModel


class AnalyticsOverview(BaseModel):
    total_interviews: int
    completed_interviews: int
    average_score: float
    best_score: float
    total_evaluated_answers: int


class ScoreTrendItem(BaseModel):
    interview_id: int
    role: str
    completed_at: datetime | None
    average_score: float


class TopicPerformanceItem(BaseModel):
    topic: str
    average_score: float
    evaluated_answers: int


class CriteriaPerformanceItem(BaseModel):
    criterion: str
    average_score: float


class InterviewTypePerformanceItem(BaseModel):
    interview_type: str
    average_score: float
    completed_interviews: int


class DifficultyPerformanceItem(BaseModel):
    difficulty: str
    average_score: float
    completed_interviews: int


class InterviewAnalyticsResponse(BaseModel):
    overview: AnalyticsOverview
    score_trends: list[ScoreTrendItem]
    topic_performance: list[TopicPerformanceItem]
    criteria_performance: list[CriteriaPerformanceItem]
    interview_type_performance: list[InterviewTypePerformanceItem]
    difficulty_performance: list[DifficultyPerformanceItem]
