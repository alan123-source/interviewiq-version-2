export const interviewTypes = [
  { value: "Technical", label: "Technical Interview" },
  { value: "Behavioral", label: "Behavioral Interview" },
  { value: "Mixed", label: "Mixed Interview" },
] as const

export const interviewDifficulties = [
  { value: "Easy", label: "Beginner" },
  { value: "Medium", label: "Intermediate" },
  { value: "Hard", label: "Advanced" },
] as const

export const interviewDurations = [15, 30, 45, 60] as const

export const interviewQuestionCounts = [5, 10, 15, 20] as const