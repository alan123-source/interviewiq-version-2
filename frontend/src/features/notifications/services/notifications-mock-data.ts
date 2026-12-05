export type NotificationType =
  | "interview"
  | "resume"
  | "achievement"
  | "system";

export type AppNotification = {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string;
  isRead: boolean;
};

export const mockNotifications: AppNotification[] = [
  {
    id: "notification-1",
    title: "Interview completed",
    message:
      "Your mock interview has been completed. Review your feedback and score.",
    type: "interview",
    createdAt: "Today, 10:30 AM",
    isRead: false,
  },
  {
    id: "notification-2",
    title: "Resume uploaded",
    message:
      "Your resume was added to your resume library successfully.",
    type: "resume",
    createdAt: "Today, 9:15 AM",
    isRead: false,
  },
  {
    id: "notification-3",
    title: "Practice milestone",
    message:
      "You have completed 5 practice sessions in this sample activity feed.",
    type: "achievement",
    createdAt: "Yesterday",
    isRead: true,
  },
  {
    id: "notification-4",
    title: "Welcome to InterviewIQ",
    message:
      "Explore your dashboard to manage resumes, practice interviews, and track progress.",
    type: "system",
    createdAt: "2 days ago",
    isRead: true,
  },
];