
export type InterviewType = "technical" | "behavioral" | "mixed"

export type InterviewDifficulty =
  | "beginner"
  | "intermediate"
  | "advanced"

export type InterviewStatus =
  | "draft"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled"

export interface InterviewConfiguration {
  resumeId: string
  type: InterviewType
  technologies: string[]
  topics: string[]
  difficulty: InterviewDifficulty
  questionCount: number
  durationMinutes: number
}

export interface Interview {
  id: string
  userId: string
  title: string
  configuration: InterviewConfiguration
  status: InterviewStatus
  startedAt?: string | null
  completedAt?: string | null
  createdAt: string
}

export interface Question {
  id: string
  interviewId: string
  text: string
  category: string
  technology: string
  difficulty: InterviewDifficulty
  order: number
}

export interface Answer {
  id: string
  interviewId: string
  questionId: string
  content: string
  submittedAt?: string | null
  isMarkedForReview: boolean
}

export interface Evaluation {
  id: string
  interviewId: string
  questionId: string
  answerId: string
  overallScore: number
  technicalAccuracy: number
  relevance: number
  completeness: number
  communicationClarity: number
  strengths: string[]
  weaknesses: string[]
  missingConcepts: string[]
  suggestedImprovements: string[]
  exampleImprovedAnswer?: string
  isSimulated: boolean
}

export interface InterviewResult {
  interviewId: string
  overallScore: number
  performanceSummary: string
  strengths: string[]
  improvementAreas: string[]
  evaluations: Evaluation[]
  isSimulated: boolean
}
