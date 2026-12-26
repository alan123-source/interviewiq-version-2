"use client"

import Link from "next/link"
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/feedback"
import {
  useInterviewAnalytics,
  useInterviewProgress,
  useInterviews,
} from "@/features/interviews/hooks/use-interviews"
import {
  formatDate,
  formatMinutes,
} from "@/features/interviews/services/interview-format"

const STATUS_LABELS = {
  created: "Not started",
  in_progress: "In progress",
  completed: "Completed",
  abandoned: "Abandoned",
} as const

export function InterviewHistory() {
  const history = useInterviews()
  const analytics = useInterviewAnalytics()
  const interviews = history.data ?? []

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
            {history.data ? interviews.length : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">
            {history.data
              ? interviews.filter((item) => item.status === "completed").length
              : "—"}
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
        <h2 className="text-lg font-semibold text-gray-900">
          Previous Sessions
        </h2>

        {history.isPending && <LoadingState message="Loading your history..." />}

        {history.isError && (
          <ErrorState
            message={history.error.message}
            onRetry={() => history.refetch()}
          />
        )}

        {history.data?.length === 0 && (
          <EmptyState
            title="No interviews yet"
            description="Your practice sessions will appear here."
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
      </section>
    </div>
  )
}