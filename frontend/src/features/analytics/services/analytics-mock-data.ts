export type ScoreTrendItem = {
  date: string
  score: number
}

export type SkillPerformanceItem = {
  skill: string
  score: number
}

export const mockAnalyticsSummary = {
  totalInterviews: 12,
  completedInterviews: 10,
  averageScore: 78,
  practiceTime: "4h 25m",
}

export const mockScoreTrend: ScoreTrendItem[] = [
  { date: "Nov 1", score: 58 },
  { date: "Nov 5", score: 64 },
  { date: "Nov 10", score: 61 },
  { date: "Nov 15", score: 70 },
  { date: "Nov 20", score: 73 },
  { date: "Nov 25", score: 76 },
  { date: "Dec 2", score: 82 },
]

export const mockSkillPerformance: SkillPerformanceItem[] = [
  { skill: "JavaScript", score: 85 },
  { skill: "React", score: 78 },
  { skill: "Backend", score: 72 },
  { skill: "Database", score: 68 },
  { skill: "Problem Solving", score: 74 },
]

export const mockPracticeActivity = [
  { day: "Mon", sessions: 2 },
  { day: "Tue", sessions: 1 },
  { day: "Wed", sessions: 3 },
  { day: "Thu", sessions: 0 },
  { day: "Fri", sessions: 2 },
  { day: "Sat", sessions: 1 },
  { day: "Sun", sessions: 0 },
]