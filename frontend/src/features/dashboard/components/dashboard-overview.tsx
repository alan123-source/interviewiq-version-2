"use client"

import Link from "next/link"
import {
  ArrowRight,
  BarChart3,
  CircleCheck,
  FileText,
  Target,
  TrendingUp,
  Users,
} from "lucide-react"
import { ErrorState, LoadingState } from "@/components/shared/feedback"
import { ScoreBar } from "@/features/analytics/components/score-bar"
import { useSession } from "@/features/auth/hooks/use-session"
import {
  useInterviewAnalytics,
  useInterviews,
} from "@/features/interviews/hooks/use-interviews"
import { formatDate } from "@/features/interviews/services/interview-format"

const STATUS_LABELS = {
  created: "Not started",
  in_progress: "In progress",
  completed: "Completed",
  abandoned: "Abandoned",
} as const

export function DashboardOverview() {
  const name = useSession().data?.user.name
  const interviews = useInterviews()
  const analytics = useInterviewAnalytics()

  const overview = analytics.data?.overview
  const hasScores = (overview?.total_evaluated_answers ?? 0) > 0
  const scores = new Map(
    analytics.data?.score_trends.map((item) => [
      item.interview_id,
      item.average_score,
    ])
  )
  const recent = [...(interviews.data ?? [])]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5)

  const score = (value: number | undefined) =>
    hasScores && value !== undefined ? `${Math.round(value)}/100` : "—"

  const stats = [
    { label: "Interviews", value: overview?.total_interviews ?? "—", icon: Users },
    { label: "Completed", value: overview?.completed_interviews ?? "—", icon: CircleCheck },
    { label: "Average score", value: score(overview?.average_score), icon: TrendingUp },
    { label: "Best answer", value: score(overview?.best_score), icon: Target },
  ]

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Your preparation workspace
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {name ? `Welcome back, ${name}!` : "Welcome back!"}
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Review your practice activity and plan your next session.
          </p>
        </div>

        <Link
          href="/dashboard/interviews/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
        >
          Start an interview
          <ArrowRight className="size-4" />
        </Link>
      </section>

      {analytics.isError && (
        <ErrorState
          title="Couldn't load your statistics"
          message={analytics.error.message}
          onRetry={() => analytics.refetch()}
        />
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <article
            key={label}
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">{label}</p>
              <Icon className="size-4 text-muted-foreground" />
            </div>
            <p className="mt-4 text-2xl font-semibold tracking-tight">
              {value}
            </p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-xl border border-border bg-card xl:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="font-semibold">Recent interviews</h2>
            <Link
              href="/dashboard/interviews/history"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          {interviews.isPending && (
            <LoadingState message="Loading your interviews..." />
          )}

          {interviews.isError && (
            <ErrorState
              message={interviews.error.message}
              onRetry={() => interviews.refetch()}
            />
          )}

          {interviews.data?.length === 0 && (
            <p className="p-5 text-sm text-muted-foreground">
              No interviews yet. Start one to see it here.
            </p>
          )}

          <div className="divide-y divide-border">
            {recent.map((interview) => (
              <Link
                key={interview.id}
                href={
                  interview.status === "completed"
                    ? `/dashboard/interviews/results?interviewId=${interview.id}`
                    : interview.status === "abandoned"
                      ? "/dashboard/interviews/history"
                      : `/dashboard/interviews/session?interviewId=${interview.id}`
                }
                className="flex flex-col gap-3 px-5 py-4 hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <FileText className="size-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{interview.role}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {interview.interview_type} · {formatDate(interview.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs">
                    {STATUS_LABELS[interview.status]}
                  </span>
                  {scores.has(interview.id) && (
                    <span className="text-sm font-semibold tabular-nums">
                      {Math.round(scores.get(interview.id)!)}/100
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-semibold">Topic performance</h2>
          </div>

          <div className="space-y-5 p-5">
            {analytics.data?.topic_performance.slice(0, 5).map((item) => (
              <ScoreBar
                key={item.topic}
                label={item.topic}
                score={item.average_score}
              />
            ))}
            {analytics.data && !hasScores && (
              <p className="text-sm text-muted-foreground">
                Scores appear after your answers are evaluated.
              </p>
            )}
          </div>

          <div className="border-t border-border px-5 py-4">
            <Link
              href="/dashboard/analytics"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              View analytics
              <BarChart3 className="size-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
