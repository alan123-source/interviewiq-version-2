
import { z } from "zod"

export const interviewConfigurationSchema = z.object({
  resumeId: z.string().min(1, "Please select a resume"),
  type: z.enum(["technical", "behavioral", "mixed"]),
  technologies: z
    .array(z.string())
    .min(1, "Select at least one technology"),
  topics: z.array(z.string()),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  questionCount: z
    .number()
    .int()
    .min(5, "Minimum 5 questions required")
    .max(30, "Maximum 30 questions allowed"),
  durationMinutes: z
    .number()
    .int()
    .min(10, "Minimum duration is 10 minutes")
    .max(120, "Maximum duration is 120 minutes"),
})

export type InterviewConfigurationFormValues = z.infer<
  typeof interviewConfigurationSchema
>
