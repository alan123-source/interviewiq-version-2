export type HelpArticle = {
  id: string;
  title: string;
  category: "Getting Started" | "Interviews" | "Resumes" | "Analytics";
  description: string;
  content: string;
};

export type SearchPage = {
  title: string;
  description: string;
  href: string;
  keywords: string[];
};

export const helpArticles: HelpArticle[] = [
  {
    id: "help-1",
    title: "How do I get started?",
    category: "Getting Started",
    description: "Learn the basic workflow of InterviewIQ.",
    content:
      "Start by reviewing your dashboard. Upload your resume, configure an interview, complete a practice session, and review your results.",
  },
  {
    id: "help-2",
    title: "How do I upload my resume?",
    category: "Resumes",
    description: "Understand the resume upload process.",
    content:
      "Open the Resume Management page and select a PDF file. The current frontend supports file selection and validation using mock data. Actual server-side parsing will be connected later.",
  },
  {
    id: "help-3",
    title: "How do I start a mock interview?",
    category: "Interviews",
    description: "Configure and begin an interview practice session.",
    content:
      "Open Interview Practice, choose your interview configuration, and start the session. The current session uses sample questions.",
  },
  {
    id: "help-4",
    title: "Where can I view my interview results?",
    category: "Interviews",
    description: "Find your scores and feedback.",
    content:
      "Open Interview History and select View Results for a session. Results currently display sample evaluation data.",
  },
  {
    id: "help-5",
    title: "How can I track my progress?",
    category: "Analytics",
    description: "Explore your preparation analytics.",
    content:
      "The Analytics page displays sample score trends, skill summaries, and practice activity. Real analytics will be connected to backend data later.",
  },
];

export const searchablePages: SearchPage[] = [
  {
    title: "Dashboard",
    description: "View your preparation overview.",
    href: "/dashboard",
    keywords: ["overview", "home", "activity"],
  },
  {
    title: "Resume Management",
    description: "Manage your uploaded resumes.",
    href: "/dashboard/resumes",
    keywords: ["resume", "pdf", "upload", "cv"],
  },
  {
    title: "New Interview",
    description: "Configure a practice interview.",
    href: "/dashboard/interviews/new",
    keywords: ["interview", "practice", "questions"],
  },
  {
    title: "Interview History",
    description: "Review previous practice sessions.",
    href: "/dashboard/interviews/history",
    keywords: ["history", "sessions", "previous"],
  },
  {
    title: "Analytics",
    description: "Explore your preparation progress.",
    href: "/dashboard/analytics",
    keywords: ["analytics", "scores", "progress"],
  },
  {
    title: "Skill Gap Analysis",
    description: "Identify skills that need improvement.",
    href: "/dashboard/skill-gap",
    keywords: ["skills", "gaps", "improvement"],
  },
  {
    title: "Recommendations",
    description: "View suggested preparation activities.",
    href: "/dashboard/recommendations",
    keywords: ["recommendations", "learning", "activities"],
  },
  {
    title: "Profile",
    description: "Manage your profile information.",
    href: "/dashboard/profile",
    keywords: ["account", "user", "settings"],
  },
];