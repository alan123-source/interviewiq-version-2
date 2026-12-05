export type InterviewHistoryItem = {
  id: string
  title: string
  role: string
  completedAt: string
  duration: string
  score: number
  questionsAnswered: number
  totalQuestions: number
  status: "completed" | "incomplete"
}

export const mockInterviewHistory: InterviewHistoryItem[] = [
  {
    id: "interview-001",
    title: "Frontend Developer Practice",
    role: "Frontend Developer",
    completedAt: "Dec 2, 2026",
    duration: "18 min",
    score: 76,
    questionsAnswered: 4,
    totalQuestions: 5,
    status: "completed",
  },
  {
    id: "interview-002",
    title: "Backend Developer Practice",
    role: "Backend Developer",
    completedAt: "Nov 29, 2026",
    duration: "22 min",
    score: 82,
    questionsAnswered: 5,
    totalQuestions: 5,
    status: "completed",
  },
  {
    id: "interview-003",
    title: "JavaScript Fundamentals",
    role: "JavaScript Developer",
    completedAt: "Nov 25, 2026",
    duration: "9 min",
    score: 0,
    questionsAnswered: 2,
    totalQuestions: 5,
    status: "incomplete",
  },
]