"use client"

import Link from "next/link"
import { useState } from "react"
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/feedback"
import { Button } from "@/components/ui/button"
import {
  useInterviewAnalytics,
  useInterviewProgress,
  useInterviews,
} from "@/features/interviews/hooks/use-interviews"
import {
  formatDate,
  formatMinutes,
} from "@/features/interviews/services/interview-format"
import type { InterviewListParams } from "../types/interview"

const PAGE_SIZE = 10

const STATUS_LABELS = {
  created: "Not started",
  in_progress: "In progress",
  completed: "Completed",
  abandoned: "Abandoned",
} as const

export function InterviewHistory() {
  const [status, setStatus] = useState<InterviewListParams["status"]>()
  const [sort, setSort] = useState<"newest" | "oldest">("newest")
  const [page, setPage] = useState(0)
  // One extra item shows whether there is a next page
  const history = useInterviews({
    status,
    sort,
    limit: PAGE_SIZE + 1,
    offset: page * PAGE_SIZE,
  })
  const analytics = useInterviewAnalytics()
  const interviews = history.data?.slice(0, PAGE_SIZE) ?? []
  const hasNext = (history.data?.length ?? 0) > PAGE_SIZE

  // Completed interviews have every question answered, so only the others
  // need a progress request
  const openIds = interviews
    .filter((item) => item.status !== "completed")
    .map((item) => item.id)
  const progress = useInterviewProgress(openIds)
  const answered = new Map(
    openIds.map((id, index) => [id, progress[index]?.data?.answered_questions])
  )

  const scores = new Map(
    analytics.data?.score_trends.map((item) => [
      item.interview_id,
      item.average_score,
    ])
  )

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Interview History
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Review your previous practice sessions and track your progress.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Sessions</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">
            {analytics.data?.overview.total_interviews ?? "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">
            {analytics.data?.overview.completed_interviews ?? "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Average Score</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">
            {scores.size > 0
              ? Math.round(analytics.data!.overview.average_score)
              : "—"}
            <span className="text-lg text-gray-400">/100</span>
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-900">
            Previous Sessions
          </h2>

          <div className="flex gap-2">
            <select
              aria-label="Filter by status"
              className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm"
              value={status ?? ""}
              onChange={(event) => {
                setStatus(
                  (event.target.value || undefined) as InterviewListParams["status"]
                )
                setPage(0)
              }}
            >
              <option value="">All statuses</option>
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort order"
              className="h-9 rounded-lg border border-gray-300 bg-white px-2 text-sm"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as "newest" | "oldest")
                setPage(0)
              }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>

        {history.isPending && <LoadingState message="Loading your history..." />}

        {history.isError && (
          <ErrorState
            message={history.error.message}
            onRetry={() => history.refetch()}
          />
        )}

        {history.data?.length === 0 && (
          <EmptyState
            title={status || page > 0 ? "Nothing to show" : "No interviews yet"}
            description={
              status || page > 0
                ? "No sessions match this view."
                : "Your practice sessions will appear here."
            }
          />
        )}

        {analytics.isError && (
          <p role="alert" className="text-sm text-red-600">
            Scores could not be loaded: {analytics.error.message}
          </p>
        )}

        <div className="space-y-3">
          {interviews.map((interview) => (
            <article
              key={interview.id}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {interview.role} Practice
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {interview.interview_type} · {interview.difficulty}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {formatDate(interview.completed_at ?? interview.created_at)}
                    {interview.completed_at &&
                      ` · ${formatMinutes(interview.started_at, interview.completed_at)}`}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      {interview.status !== "completed"
                        ? STATUS_LABELS[interview.status]
                        : scores.has(interview.id)
                          ? `${Math.round(scores.get(interview.id)!)}/100`
                          : STATUS_LABELS.completed}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {interview.status === "completed"
                        ? interview.total_questions
                        : (answered.get(interview.id) ?? "—")}
                      /{interview.total_questions} answered
                    </p>
                  </div>

                  {interview.status === "completed" && (
                    <Link
                      href={`/dashboard/interviews/results?interviewId=${interview.id}`}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                      View Results
                    </Link>
                  )}

                  {(interview.status === "created" ||
                    interview.status === "in_progress") && (
                    <Link
                      href={`/dashboard/interviews/session?interviewId=${interview.id}`}
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                      {interview.status === "created" ? "Start" : "Resume"}
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {(page > 0 || hasNext) && (
          <nav
            aria-label="History pages"
            className="flex items-center justify-between"
          >
            <Button
              variant="outline"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-500">Page {page + 1}</span>
            <Button
              variant="outline"
              disabled={!hasNext || history.isPlaceholderData}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </nav>
        )}
      </section>
    </div>
  )
}