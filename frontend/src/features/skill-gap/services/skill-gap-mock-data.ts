export type SkillGapItem = {
  skill: string
  currentLevel: number
  targetLevel: number
  priority: "High" | "Medium" | "Low"
  recommendation: string
}

export const mockSkillGaps: SkillGapItem[] = [
  {
    skill: "Database Design",
    currentLevel: 55,
    targetLevel: 85,
    priority: "High",
    recommendation:
      "Practice SQL joins, indexing, normalization, and database design questions.",
  },
  {
    skill: "Problem Solving",
    currentLevel: 62,
    targetLevel: 90,
    priority: "High",
    recommendation:
      "Solve array, hashmap, binary search, and sliding window problems regularly.",
  },
  {
    skill: "Backend Development",
    currentLevel: 70,
    targetLevel: 85,
    priority: "Medium",
    recommendation:
      "Review REST APIs, authentication, middleware, and error handling.",
  },
  {
    skill: "React",
    currentLevel: 78,
    targetLevel: 85,
    priority: "Low",
    recommendation:
      "Practice component design, hooks, state management, and performance concepts.",
  },
  {
    skill: "JavaScript",
    currentLevel: 82,
    targetLevel: 90,
    priority: "Low",
    recommendation:
      "Review closures, promises, async/await, and event loop concepts.",
  },
]