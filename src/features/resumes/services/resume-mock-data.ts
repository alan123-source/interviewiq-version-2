export type ResumeStatus =
  | "analyzed"
  | "processing"
  | "uploaded"
  | "failed"

export type ResumeItem = {
  id: string
  fileName: string
  uploadedAt: string
  fileSize: string
  status: ResumeStatus
  skills: string[]
  summary: string
}

export const mockResumes: ResumeItem[] = [
  {
    id: "resume-001",
    fileName: "Alan_Paul_John_Resume.pdf",
    uploadedAt: "2026-11-28",
    fileSize: "245 KB",
    status: "analyzed",
    skills: [
      "Python",
      "JavaScript",
      "React",
      "Node.js",
      "FastAPI",
      "PostgreSQL",
    ],
    summary:
      "Sample resume analysis showing frontend and backend development skills.",
  },
  {
    id: "resume-002",
    fileName: "Software_Developer_Resume.pdf",
    uploadedAt: "2026-11-20",
    fileSize: "180 KB",
    status: "uploaded",
    skills: [],
    summary: "This resume has not been analyzed yet.",
  },
]