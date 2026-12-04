
export interface User {
  id: string
  name: string
  email: string
  image?: string | null
  bio?: string | null
  targetRole?: string | null
  preferredTechnologies: string[]
  createdAt: string
  updatedAt: string
}

export interface UserProfile extends User {
  education: Education[]
  experience: Experience[]
}

export interface Education {
  id: string
  institution: string
  degree: string
  fieldOfStudy?: string
  startDate: string
  endDate?: string | null
}

export interface Experience {
  id: string
  company: string
  position: string
  description?: string
  startDate: string
  endDate?: string | null
  isCurrent: boolean
}
