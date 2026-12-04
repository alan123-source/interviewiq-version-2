export type UserProfileData = {
  fullName: string
  email: string
  targetRole: string
  experienceLevel: string
  bio: string
}

export const mockUserProfile: UserProfileData = {
  fullName: "Alex Morgan",
  email: "alex@example.com",
  targetRole: "Full Stack Developer",
  experienceLevel: "Entry Level",
  bio: "Computer engineering student preparing for software engineering interviews.",
}