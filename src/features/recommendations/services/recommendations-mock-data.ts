export type Recommendation = {
  id: string;
  title: string;
  category: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  estimatedDuration: string;
  actionLabel: string;
  actionHref: string;
};

export const mockRecommendations: Recommendation[] = [
  {
    id: "rec-1",
    title: "Practice Database Design",
    category: "Technical Skills",
    description:
      "Strengthen your understanding of database relationships, normalization, indexing, and SQL queries.",
    priority: "High",
    estimatedDuration: "30 minutes",
    actionLabel: "Practice Interview",
    actionHref: "/dashboard/interviews/new",
  },
  {
    id: "rec-2",
    title: "Improve Problem Solving",
    category: "DSA",
    description:
      "Practice array, hashmap, and sliding-window problems to improve your problem-solving approach.",
    priority: "High",
    estimatedDuration: "45 minutes",
    actionLabel: "Start Practice",
    actionHref: "/dashboard/interviews/new",
  },
  {
    id: "rec-3",
    title: "Review Your Resume",
    category: "Career Preparation",
    description:
      "Review your uploaded resume and make sure your technical skills and projects are clearly represented.",
    priority: "Medium",
    estimatedDuration: "15 minutes",
    actionLabel: "View Resumes",
    actionHref: "/dashboard/resumes",
  },
  {
    id: "rec-4",
    title: "Explore Your Skill Gaps",
    category: "Learning",
    description:
      "Review your current skill levels and identify areas that need more preparation.",
    priority: "Medium",
    estimatedDuration: "10 minutes",
    actionLabel: "View Skill Gaps",
    actionHref: "/dashboard/skill-gap",
  },
  {
    id: "rec-5",
    title: "Complete a Mock Interview",
    category: "Interview Practice",
    description:
      "Complete a practice session to evaluate your answers and become more comfortable with interview questions.",
    priority: "Low",
    estimatedDuration: "20 minutes",
    actionLabel: "Start Interview",
    actionHref: "/dashboard/interviews/new",
  },
];