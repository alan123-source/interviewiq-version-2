// The only values the backend sets: uploaded -> processed -> parsed
export type ResumeStatus = "uploaded" | "processed" | "parsed"

// Backend ResumeAIData schema
export interface ResumeAIData {
  summary: string | null
  technical_skills: string[]
  tools: string[]
  concepts: string[]
  education: string[]
  experience: string[]
  projects: string[]
}

// Backend ResumeResponse schema
export interface Resume {
  id: number
  original_filename: string
  status: ResumeStatus
  created_at: string
  ai_data: ResumeAIData | null
}

export interface ResumeService {
  list(signal?: AbortSignal): Promise<Resume[]>
  get(id: number, signal?: AbortSignal): Promise<Resume>
  upload(file: File): Promise<Resume>
  extract(id: number): Promise<Resume>
  parse(id: number): Promise<Resume>
  remove(id: number): Promise<void>
}
