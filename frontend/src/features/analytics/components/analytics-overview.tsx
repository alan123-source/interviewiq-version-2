"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/feedback"
import { useInterviewAnalytics } from "@/features/interviews/hooks/use-interviews"
import { formatDate } from "@/features/interviews/services/interview-format"
import { ScoreBar } from "./score-bar"

const TREND_LENGTH = 8

export function AnalyticsOverview() {
  const query = useInterviewAnalytics()

  if (query.isError) {
    return (
      <ErrorState
        title="Couldn't load your analytics"
        message={query.error.message}
        onRetry={() => query.refetch()}
      />
    )
  }

  if (!query.data) {
    return <LoadingState message="Loading your analytics..." />
  }

  const data = query.data
  const { overview } = data
  const hasScores = overview.total_evaluated_answers > 0
  const trend = [...data.score_trends]
    .sort((a, b) => (a.completed_at ?? "").localeCompare(b.completed_at ?? ""))
    .slice(-TREND_LENGTH)

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total Interviews" value={overview.total_interviews} />
        <Stat label="Completed" value={overview.completed_interviews} />
        <Stat
          label="Average Score"
          value={hasScores ? `${Math.round(overview.average_score)}/100` : "—"}
        />
        <Stat
          label="Evaluated Answers"
          value={overview.total_evaluated_answers}
        />
      </div>

      {!hasScores ? (
        <div>
          <EmptyState
            title="No scores yet"
            description="Complete an interview to see your performance here."
          />
          <p className="text-center text-sm font-medium underline">
            <Link href="/dashboard/interviews/new">Start an interview</Link>
          </p>
        </div>
      ) : (
        <>
          {trend.length > 0 && (
            <Panel title="Score progress">
              <div className="flex h-56 items-end gap-3">
                {trend.map((item) => (
                  <Link
                    key={item.interview_id}
                    href={`/dashboard/interviews/results?interviewId=${item.interview_id}`}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    title={item.role}
                  >
                    <span className="text-xs font-medium">
                      {Math.round(item.average_score)}
                    </span>
                    <span className="flex h-40 w-full max-w-16 items-end">
                      <span
                        className="w-full rounded-t-md bg-primary"
                        style={{ height: `${item.average_score}%` }}
                      />
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {item.completed_at ? formatDate(item.completed_at) : "—"}
                    </span>
                  </Link>
                ))}
              </div>
            </Panel>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="Performance by topic">
              {data.topic_performance.map((item) => (
                <ScoreBar
                  key={item.topic}
                  label={item.topic}
                  score={item.average_score}
                  detail={`${item.evaluated_answers} answered`}
                />
              ))}
            </Panel>

            <Panel title="Evaluation criteria">
              {data.criteria_performance.map((item) => (
                <ScoreBar
                  key={item.criterion}
                  label={item.criterion}
                  score={item.average_score}
                />
              ))}
            </Panel>

            <Panel title="By interview type">
              {data.interview_type_performance.map((item) => (
                <ScoreBar
                  key={item.interview_type}
                  label={item.interview_type}
                  score={item.average_score}
                  detail={`${item.completed_interviews} completed`}
                />
              ))}
            </Panel>

            <Panel title="By difficulty">
              {data.difficulty_performance.map((item) => (
                <ScoreBar
                  key={item.difficulty}
                  label={item.difficulty}
                  score={item.average_score}
                  detail={`${item.completed_interviews} completed`}
                />
              ))}
            </Panel>
          </div>
        </>
      )}
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-3 text-2xl font-semibold">{value}</p>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  )
}
