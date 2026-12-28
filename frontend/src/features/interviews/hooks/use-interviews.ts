"use client"

import {
  skipToken,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { useSession } from "@/features/auth/hooks/use-session"

import { interviewService } from "../services/interview-services"
import type { InterviewCreate, InterviewListParams } from "../types/interview"

export const interviewKeys = {
  all: (userId: number) => ["interviews", userId] as const,
  list: (userId: number, params: InterviewListParams = {}) =>
    [...interviewKeys.all(userId), "list", params] as const,
  session: (userId: number, id: number) =>
    [...interviewKeys.all(userId), "session", id] as const,
  progress: (userId: number, id: number) =>
    [...interviewKeys.all(userId), "progress", id] as const,
  report: (userId: number, id: number) =>
    [...interviewKeys.all(userId), "report", id] as const,
  recommendations: (userId: number, id: number) =>
    [...interviewKeys.all(userId), "recommendations", id] as const,
  skillGaps: (userId: number) =>
    [...interviewKeys.all(userId), "skill-gaps"] as const,
  analytics: (userId: number) =>
    [...interviewKeys.all(userId), "analytics"] as const,
}

function useUserId() {
  return useSession().data?.user.id
}

export function useCreateInterview() {
  const userId = useUserId()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: InterviewCreate) => interviewService.create(data),
    // A repeated request would create a second interview
    retry: false,
    // Also after an error: it may have been saved before the failure
    onSettled: () =>
      userId !== undefined &&
      queryClient.invalidateQueries({ queryKey: interviewKeys.all(userId) }),
  })
}

export function useInterviews(params: InterviewListParams = {}) {
  const userId = useUserId()

  return useQuery({
    queryKey: interviewKeys.list(userId ?? 0, params),
    queryFn:
      userId === undefined
        ? skipToken
        : ({ signal }) => interviewService.list(params, signal),
    // Keeps the current page on screen while the next one loads
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === userId ? previous : undefined,
    refetchOnMount: "always",
  })
}

export function useInterviewAnalytics() {
  const userId = useUserId()

  return useQuery({
    queryKey: interviewKeys.analytics(userId ?? 0),
    queryFn:
      userId === undefined
        ? skipToken
        : ({ signal }) => interviewService.analytics(signal),
    refetchOnMount: "always",
  })
}

export function useInterviewProgress(ids: number[]) {
  const userId = useUserId()

  return useQueries({
    queries: ids.map((id) => ({
      queryKey: interviewKeys.progress(userId ?? 0, id),
      queryFn:
        userId === undefined
          ? skipToken
          : ({ signal }: { signal: AbortSignal }) =>
              interviewService.progress(id, signal),
      refetchOnMount: "always" as const,
    })),
  })
}

// Loads everything the session needs, starting the interview on first visit
export function useInterviewSession(id: number | null) {
  const userId = useUserId()

  return useQuery({
    queryKey: interviewKeys.session(userId ?? 0, id ?? 0),
    queryFn:
      userId === undefined || id === null
        ? skipToken
        : async () => {
            let interview = await interviewService.get(id)

            if (interview.status === "created") {
              try {
                interview = await interviewService.start(id)
              } catch (error) {
                // Another tab may have started it first
                interview = await interviewService.get(id)
                if (interview.status === "created") throw error
              }
            }

            const [questions, answers] = await Promise.all([
              interviewService.questions(id),
              interviewService.answers(id),
            ])

            return { interview, questions, answers }
          },
    // Never show a session left over from an earlier visit
    gcTime: 0,
  })
}

export function useInterviewReport(id: number | null) {
  const userId = useUserId()

  return useQuery({
    queryKey: interviewKeys.report(userId ?? 0, id ?? 0),
    queryFn:
      userId === undefined || id === null
        ? skipToken
        : async ({ signal }) => {
            const [interview, report] = await Promise.all([
              interviewService.get(id, signal),
              interviewService.report(id, signal),
            ])
            return { interview, report }
          },
  })
}

// Pass null until the user asks: the first request calls the AI
export function useRecommendations(id: number | null) {
  const userId = useUserId()

  return useQuery({
    queryKey: interviewKeys.recommendations(userId ?? 0, id ?? 0),
    queryFn:
      userId === undefined || id === null
        ? skipToken
        : () => interviewService.recommendations(id),
    // The backend stores them, so they do not change
    staleTime: Infinity,
    // Retrying is left to the user: each attempt may call the AI
    retry: false,
  })
}

export function useSkillGaps() {
  const userId = useUserId()

  return useQuery({
    queryKey: interviewKeys.skillGaps(userId ?? 0),
    queryFn:
      userId === undefined
        ? skipToken
        : ({ signal }) => interviewService.skillGaps(signal),
    refetchOnMount: "always",
  })
}
