export type InterviewQuestion = {
  id: string
  category: string
  difficulty: "Easy" | "Medium" | "Hard"
  question: string
}

export const mockInterviewQuestions: InterviewQuestion[] = [
  {
    id: "question-1",
    category: "JavaScript",
    difficulty: "Easy",
    question:
      "What is the difference between let, const, and var in JavaScript?",
  },
  {
    id: "question-2",
    category: "React",
    difficulty: "Medium",
    question:
      "Explain the difference between state and props in React. When would you use each?",
  },
  {
    id: "question-3",
    category: "Backend",
    difficulty: "Medium",
    question:
      "What is middleware in Express.js? Explain a practical use case.",
  },
  {
    id: "question-4",
    category: "Database",
    difficulty: "Medium",
    question:
      "What is the difference between SQL and NoSQL databases? Give examples of when you would choose each.",
  },
  {
    id: "question-5",
    category: "Problem Solving",
    difficulty: "Hard",
    question:
      "How would you approach finding the first non-repeating character in a string? Explain your approach and its time complexity.",
  },
]