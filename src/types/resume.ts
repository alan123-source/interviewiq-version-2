
export type ResumeStatus =
  | "uploaded"
  | "processing"
  | "completed"
  | "failed"

export interface Resume {
  id: string
  userId: string
  originalFilename: string
  fileSize: number
  status: ResumeStatus
  uploadedAt: string
  isActive: boolean
}

export interface ResumeAnalysis {
  id: string
  resumeId: string
  personalInfo: {
    name?: string
    email?: string
    phone?: string
    location?: string
  }
  summary: string
  technicalSkills: string[]
  tools: string[]
  concepts: string[]
  education: EducationSummary[]
  experience: ExperienceSummary[]
  projects: ProjectSummary[]
  analyzedAt: string
  isSimulated: boolean
}

export interface EducationSummary {
  institution: string
  degree: string
  fieldOfStudy?: string
}

export interface ExperienceSummary {
  company: string
  position: string
  description?: string
}

export interface ProjectSummary {
  name: string
  description?: string
  technologies: string[]
}
