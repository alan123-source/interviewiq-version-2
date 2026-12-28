import { apiClient } from "@/lib/api/client"

import type {
  Answer,
  Interview,
  InterviewAnalytics,
  InterviewCreate,
  InterviewListParams,
  InterviewProgress,
  InterviewRecommendations,
  InterviewReport,
  Question,
  SkillGaps,
} from "../types/interview"

// No signal on state-changing requests, so that apiClient can share one
// response between identical requests made at the same time
export const interviewService = {
  create(data: InterviewCreate) {
    return apiClient<Interview>("/interviews/", {
      method: "POST",
      body: JSON.stringify(data),
    })
  },

  list(params: InterviewListParams = {}, signal?: AbortSignal) {
    const query = new URLSearchParams()

    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) query.set(key, String(value))
    }

    const suffix = query.size > 0 ? `?${query}` : ""

    return apiClient<Interview[]>(`/interviews/${suffix}`, { signal })
  },

  get(id: number, signal?: AbortSignal) {
    return apiClient<Interview>(`/interviews/${id}`, { signal })
  },

  start(id: number) {
    return apiClient<Interview>(`/interviews/${id}/start`, { method: "PATCH" })
  },

  complete(id: number) {
    return apiClient<Interview>(`/interviews/${id}/complete`, {
      method: "PATCH",
    })
  },

  questions(id: number, signal?: AbortSignal) {
    return apiClient<Question[]>(`/interviews/${id}/questions`, { signal })
  },

  answers(id: number, signal?: AbortSignal) {
    return apiClient<Answer[]>(`/answers/interviews/${id}`, { signal })
  },

  submitAnswer(interviewId: number, questionId: number, answerText: string) {
    return apiClient<Answer>(
      `/answers/interviews/${interviewId}/questions/${questionId}`,
      { method: "POST", body: JSON.stringify({ answer_text: answerText }) }
    )
  },

  evaluateAnswer(answerId: number) {
    return apiClient<Answer>(`/answers/${answerId}/evaluate`, {
      method: "POST",
    })
  },

  progress(id: number, signal?: AbortSignal) {
    return apiClient<InterviewProgress>(`/answers/interviews/${id}/progress`, {
      signal,
    })
  },

  report(id: number, signal?: AbortSignal) {
    return apiClient<InterviewReport>(`/interviews/${id}/report`, { signal })
  },

  // The first call for an interview generates them, which can take a while
  recommendations(id: number) {
    return apiClient<InterviewRecommendations>(
      `/interviews/${id}/recommendations`
    )
  },

  skillGaps(signal?: AbortSignal) {
    return apiClient<SkillGaps>("/analytics/skill-gaps", { signal })
  },

  analytics(signal?: AbortSignal) {
    return apiClient<InterviewAnalytics>("/analytics/interviews", { signal })
  },
}
