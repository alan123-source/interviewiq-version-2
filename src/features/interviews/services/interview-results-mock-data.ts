export type InterviewResult = {
  overallScore: number
  completedAt: string
  duration: string
  totalQuestions: number
  answeredQuestions: number
  categoryScores: {
    category: string
    score: number
  }[]
  strengths: string[]
  improvements: string[]
  feedback: string
}

export const mockInterviewResult: InterviewResult = {
  overallScore: 76,
  completedAt: "December 3, 2026",
  duration: "18 min",
  totalQuestions: 5,
  answeredQuestions: 4,
  categoryScores: [
    { category: "Technical Knowledge", score: 80 },
    { category: "Problem Solving", score: 72 },
    { category: "Communication", score: 75 },
  ],
  strengths: [
    "Good understanding of core technical concepts",
    "Answers were structured and easy to follow",
    "Demonstrated practical knowledge of development tools",
  ],
  improvements: [
    "Explain time and space complexity more clearly",
    "Include more practical examples in technical answers",
    "Provide more detailed reasoning for problem-solving questions",
  ],
  feedback:
    "You demonstrated a solid foundation in the topics covered. Continue practicing technical explanations and problem-solving questions to improve consistency.",
}