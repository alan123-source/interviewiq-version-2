from pydantic import BaseModel


class QuestionReportItem(BaseModel):
    question_id: int
    question: str
    answer_id: int
    answer_text: str
    overall_score: float
    evaluation: dict


class InterviewReportResponse(BaseModel):
    interview_id: int
    role: str
    difficulty: str
    interview_type: str
    status: str

    total_questions: int
    answered_questions: int
    evaluated_questions: int

    average_score: float
    criteria_averages: dict[str, float]

    strengths: list[str]
    weaknesses: list[str]
    missing_concepts: list[str]
    suggestions: list[str]

    question_results: list[QuestionReportItem]