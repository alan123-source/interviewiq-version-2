
export interface AnalyticsOverview {
  totalInterviews: number
  averageScore: number
  bestScore: number
  completionRate: number
  practiceDurationMinutes: number
  readinessScore?: number
  isSimulated: boolean
}

export interface ScoreProgress {
  date: string
  score: number
}

export interface SkillPerformance {
  skill: string
  score: number
  interviewCount: number
  proficiency: "beginner" | "intermediate" | "advanced"
}

export interface RecentActivity {
  id: string
  type: "interview_completed" | "resume_uploaded" | "profile_updated"
  description: string
  createdAt: string
}
