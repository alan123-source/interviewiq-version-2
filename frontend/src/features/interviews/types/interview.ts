// Mirrors the backend schemas in app/schemas

export type InterviewType = "Technical" | "HR" | "Behavioral" | "Mixed"
export type InterviewDifficulty = "Easy" | "Medium" | "Hard"
export type InterviewStatus =
  | "created"
  | "in_progress"
  | "completed"
  | "abandoned"

export interface InterviewCreate {
  role: string
  difficulty: InterviewDifficulty
  interview_type: InterviewType
  resume_id: number | null
  total_questions: number
}

export interface Interview {
  id: number
  user_id: number
  resume_id: number | null
  role: string
  difficulty: string
  interview_type: string
  status: InterviewStatus
  total_questions: number
  started_at: string | null
  completed_at: string | null
  created_at: string
}

export interface Question {
  id: number
  interview_id: number
  question: string
  topic: string | null
  difficulty: string
  order_index: number
  created_at: string
}

export interface Answer {
  id: number
  question_id: number
  answer_text: string
  overall_score: number | null
  evaluation_status: "pending" | "evaluating" | "evaluated" | "failed"
}

export interface InterviewProgress {
  total_questions: number
  answered_questions: number
}

export interface InterviewReport {
  interview_id: number
  role: string
  total_questions: number
  answered_questions: number
  average_score: number
  criteria_averages: Record<string, number>
  strengths: string[]
  weaknesses: string[]
  missing_concepts: string[]
  suggestions: string[]
}

export interface InterviewAnalytics {
  overview: {
    total_interviews: number
    completed_interviews: number
    average_score: number
    best_score: number
    total_evaluated_answers: number
  }
  score_trends: {
    interview_id: number
    role: string
    completed_at: string | null
    average_score: number
  }[]
  topic_performance: {
    topic: string
    average_score: number
    evaluated_answers: number
  }[]
  criteria_performance: { criterion: string; average_score: number }[]
  interview_type_performance: {
    interview_type: string
    average_score: number
    completed_interviews: number
  }[]
  difficulty_performance: {
    difficulty: string
    average_score: number
    completed_interviews: number
  }[]
}

export interface LearningRecommendation {
  topic: string
  priority: "High" | "Medium" | "Low"
  reason: string
  learning_objectives: string[]
  suggested_exercises: string[]
}

export interface InterviewRecommendations {
  interview_id: number
  overall_score: number
  recommendations: LearningRecommendation[]
  general_advice: string[]
}

export interface SkillGaps {
  target_score: number
  skills: {
    topic: string
    average_score: number
    evaluated_answers: number
    gap: number
    priority: "High" | "Medium" | "Strong"
    missing_concepts: string[]
  }[]
}

export interface InterviewListParams {
  status?: "created" | "in_progress" | "completed" | "abandoned"
  sort?: "newest" | "oldest"
  limit?: number
  offset?: number
}
