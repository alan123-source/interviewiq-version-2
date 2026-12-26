"use client"

import Link from "next/link"
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/feedback"
import { ScoreBar } from "@/features/analytics/components/score-bar"
import { useSkillGaps } from "@/features/interviews/hooks/use-interviews"

const PRIORITY = {
  High: { label: "High priority", style: "bg-red-50 text-red-700" },
  Medium: { label: "Medium priority", style: "bg-amber-50 text-amber-700" },
  Strong: { label: "On target", style: "bg-emerald-50 text-emerald-700" },
}

export function SkillGapView() {
  const query = useSkillGaps()

  if (query.isError) {
    return (
      <ErrorState
        title="Couldn't load your skill gaps"
        message={query.error.message}
        onRetry={() => query.refetch()}
      />
    )
  }

  if (!query.data) {
    return <LoadingState message="Loading your skill gaps..." />
  }

  const { skills, target_score } = query.data

  if (skills.length === 0) {
    return (
      <div>
        <EmptyState
          title="No results yet"
          description="Complete an interview to see which topics need work."
        />
        <p className="text-center text-sm font-medium underline">
          <Link href="/dashboard/interviews/new">Start an interview</Link>
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Each topic is compared with a benchmark of {target_score}/100, using the
        answers from your completed interviews.
      </p>

      {skills.map((item) => (
        <article key={item.topic} className="rounded-xl border bg-card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">{item.topic}</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${PRIORITY[item.priority].style}`}
            >
              {PRIORITY[item.priority].label}
            </span>
          </div>

          <ScoreBar
            label="Your average"
            score={item.average_score}
            detail={`${item.evaluated_answers} answered`}
          />

          {item.missing_concepts.length > 0 && (
            <p className="mt-4 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                Concepts to review:
              </span>{" "}
              {item.missing_concepts.join(", ")}
            </p>
          )}
        </article>
      ))}
    </div>
  )
}
