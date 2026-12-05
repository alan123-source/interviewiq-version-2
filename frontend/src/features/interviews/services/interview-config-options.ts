export const interviewTypes = [
  { value: "technical", label: "Technical Interview" },
  { value: "behavioral", label: "Behavioral Interview" },
  { value: "mixed", label: "Mixed Interview" },
] as const

export const interviewDifficulties = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
] as const

export const interviewDurations = [15, 30, 45, 60] as const

export const interviewQuestionCounts = [5, 10, 15, 20] as const