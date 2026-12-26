"use client"

import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"

import { useSession } from "@/features/auth/hooks/use-session"

import { resumeService } from "../services/resume-services"
import type { Resume } from "../types/resume"

export const resumeKeys = {
  all: (userId: number) => ["resumes", userId] as const,
  list: (userId: number) => [...resumeKeys.all(userId), "list"] as const,
  detail: (userId: number, id: number) =>
    [...resumeKeys.all(userId), "detail", id] as const,
}

export type ProcessState = {
  stage: "checking" | "extracting" | "analyzing" | null
  error: Error | null
}

const IDLE: ProcessState = { stage: null, error: null }

// Kept outside resumeKeys, so list refetches and cancellations leave it alone.
// Logout still removes it with every other non-auth query.
const processKey = (userId: number, id: number) =>
  ["resume-process", userId, id] as const

function useUserId() {
  return useSession().data?.user.id
}

function requireUserId(userId: number | undefined): number {
  if (userId === undefined) {
    throw new Error("Please log in to manage your resumes.")
  }
  return userId
}

export function useResumes() {
  const userId = useUserId()

  return useQuery({
    // 0 is a placeholder: nothing is fetched or stored while signed out
    queryKey: resumeKeys.list(userId ?? 0),
    queryFn:
      userId === undefined
        ? skipToken
        : ({ signal }) => resumeService.list(signal),
  })
}

export function useResume(id: number | null | undefined) {
  const userId = useUserId()
  const resumeId = typeof id === "number" && Number.isInteger(id) && id > 0 ? id : null

  return useQuery({
    queryKey: resumeKeys.detail(userId ?? 0, resumeId ?? 0),
    queryFn:
      userId === undefined || resumeId === null
        ? skipToken
        : ({ signal }) => resumeService.get(resumeId, signal),
  })
}

// Writes a server response into the caches that already exist. It never creates
// one, so a late response cannot bring back data that logout has removed.
async function saveResume(
  queryClient: QueryClient,
  userId: number,
  resume: Resume
) {
  const listKey = resumeKeys.list(userId)
  const detailKey = resumeKeys.detail(userId, resume.id)

  // An older fetch that is still running must not overwrite the new value
  await queryClient.cancelQueries({ queryKey: resumeKeys.all(userId) })

  queryClient.setQueryData<Resume[]>(listKey, (list) =>
    list?.some((item) => item.id === resume.id)
      ? list.map((item) => (item.id === resume.id ? resume : item))
      : list && [resume, ...list]
  )
  queryClient.setQueryData<Resume>(detailKey, (old) => old && resume)
}

export function useUploadResume() {
  const userId = useUserId()
  const queryClient = useQueryClient()

  return useMutation({
    onMutate: () => ({ userId: requireUserId(userId) }),
    mutationFn: (file: File) => resumeService.upload(file),
    // A repeated upload would create a duplicate
    retry: false,
    onSuccess: (resume, _file, context) =>
      saveResume(queryClient, context.userId, resume),
    // Also after an error: the file may have been saved before the failure
    onSettled: (_data, _error, _file, context) =>
      context &&
      queryClient.invalidateQueries({ queryKey: resumeKeys.list(context.userId) }),
  })
}

// Shared progress of one resume's processing, whichever component started it
export function useProcessState(id: number): ProcessState {
  const userId = useUserId()

  const { data } = useQuery<ProcessState>({
    queryKey: processKey(userId ?? 0, id),
    queryFn: skipToken,
  })

  return data ?? IDLE
}

const runningJobs = new WeakMap<QueryClient, Map<string, Promise<Resume>>>()

// A second request for a resume that is already running joins the first one
function processResume(
  queryClient: QueryClient,
  userId: number,
  id: number
): Promise<Resume> {
  const jobs = runningJobs.get(queryClient) ?? new Map<string, Promise<Resume>>()
  runningJobs.set(queryClient, jobs)

  const jobKey = `${userId}:${id}`
  const running = jobs.get(jobKey)
  if (running) return running

  const setState = (
    stage: ProcessState["stage"],
    error: Error | null = null
  ) =>
    queryClient.setQueryData<ProcessState>(processKey(userId, id), {
      stage,
      error,
    })

  const run = async () => {
    try {
      setState("checking")

      // Start from the status saved on the server, so that a retry continues
      // after the last successful stage
      let resume = await resumeService.get(id)
      await saveResume(queryClient, userId, resume)

      if (resume.status === "uploaded") {
        setState("extracting")
        resume = await resumeService.extract(id)
        await saveResume(queryClient, userId, resume)
      }

      if (resume.status === "processed") {
        setState("analyzing")
        resume = await resumeService.parse(id)
        await saveResume(queryClient, userId, resume)
      }

      setState(null)
      return resume
    } catch (error) {
      setState(null, error as Error)
      throw error
    } finally {
      jobs.delete(jobKey)
    }
  }

  const job = run()
  jobs.set(jobKey, job)
  return job
}

export function useProcessResume() {
  const userId = useUserId()
  const queryClient = useQueryClient()

  return useMutation({
    onMutate: () => ({ userId: requireUserId(userId) }),
    mutationFn: (id: number) =>
      processResume(queryClient, requireUserId(userId), id),
    retry: false,
    onSettled: (_data, _error, _id, context) =>
      context &&
      queryClient.invalidateQueries({ queryKey: resumeKeys.all(context.userId) }),
  })
}

export function useDeleteResume() {
  const userId = useUserId()
  const queryClient = useQueryClient()

  return useMutation({
    onMutate: () => ({ userId: requireUserId(userId) }),
    mutationFn: (id: number) => resumeService.remove(id),
    retry: false,
    onSuccess: async (_data, id, context) => {
      await queryClient.cancelQueries({ queryKey: resumeKeys.all(context.userId) })
      queryClient.setQueryData<Resume[]>(resumeKeys.list(context.userId), (list) =>
        list?.filter((item) => item.id !== id)
      )
      // Removed, not invalidated: refetching a deleted resume would return 404
      queryClient.removeQueries({
        queryKey: resumeKeys.detail(context.userId, id),
      })
    },
    onSettled: (_data, _error, _id, context) =>
      context &&
      queryClient.invalidateQueries({ queryKey: resumeKeys.list(context.userId) }),
  })
}
