"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/feedback"
import { useInterviewReport } from "@/features/interviews/hooks/use-interviews"
import {
  formatDate,
  formatMinutes,
  parseInterviewId,
} from "@/features/interviews/services/interview-format"

const CRITERIA_LABELS: Record<string, string> = {
  correctness: "Correctness",
  relevance: "Relevance",
  technical_depth: "Technical Depth",
  clarity: "Clarity",
}

// Feedback is collected from every answer, so long lists are shortened
const MAX_ITEMS = 8

export function InterviewResults() {
  const interviewId = parseInterviewId(useSearchParams().get("interviewId"))
  const query = useInterviewReport(interviewId)

  if (interviewId === null) {
    return (
      <div>
        <EmptyState
          title="No interview selected"
          description="Choose a completed interview from your history."
        />
        <p className="text-center text-sm font-medium underline">
          <Link href="/dashboard/interviews/history">Go to history</Link>
        </p>
      </div>
    )
  }

  if (query.isError) {
    return (
      <ErrorState
        title="Couldn't load these results"
        message={query.error.message}
        onRetry={() => query.refetch()}
      />
    )
  }

  if (!query.data) {
    return <LoadingState message="Loading your results..." />
  }

  const { interview, report } = query.data
  const categoryScores = Object.entries(report.criteria_averages).map(
    ([key, score]) => ({
      category: CRITERIA_LABELS[key] ?? key,
      score: Math.round(score),
    })
  )
  const strengths = report.strengths.slice(0, MAX_ITEMS)
  const improvements = report.weaknesses.slice(0, MAX_ITEMS)
  const suggestions = report.suggestions.slice(0, MAX_ITEMS)
  const missingConcepts = report.missing_concepts.slice(0, MAX_ITEMS)

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-sm font-medium text-gray-500">
          {report.role}
        </p>

        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-gray-900">
          Interview Results
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Review your performance and identify areas for improvement.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Overall Score</p>

          <p className="mt-3 text-4xl font-semibold text-gray-900">
            {Math.round(report.average_score)}
            <span className="text-lg text-gray-400">/100</span>
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Average across all answers
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Questions Answered</p>

          <p className="mt-3 text-4xl font-semibold text-gray-900">
            {report.answered_questions}
            <span className="text-lg text-gray-400">
              /{report.total_questions}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Duration</p>

          <p className="mt-3 text-4xl font-semibold text-gray-900">
            {formatMinutes(interview.started_at, interview.completed_at)}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {interview.completed_at && formatDate(interview.completed_at)}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Performance Breakdown
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Average scores across evaluation criteria.
        </p>

        <div className="mt-6 space-y-5">
          {categoryScores.map((item) => (
            <div key={item.category}>
              <div className="mb-2 flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-gray-700">
                  {item.category}
                </p>

                <p className="text-sm font-semibold text-gray-900">
                  {item.score}%
                </p>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-gray-900"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Strengths
          </h2>

          <ul className="mt-4 space-y-3">
            {strengths.map((strength) => (
              <li
                key={strength}
                className="flex gap-3 text-sm leading-relaxed text-gray-600"
              >
                <span className="text-green-600">✓</span>
                {strength}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Areas to Improve
          </h2>

          <ul className="mt-4 space-y-3">
            {improvements.map((improvement) => (
              <li
                key={improvement}
                className="flex gap-3 text-sm leading-relaxed text-gray-600"
              >
                <span className="text-amber-600">•</span>
                {improvement}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Interview Feedback
        </h2>

        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-gray-600">
          {suggestions.map((suggestion) => (
            <li key={suggestion}>{suggestion}</li>
          ))}
        </ul>

        {missingConcepts.length > 0 && (
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            <span className="font-medium text-gray-900">
              Concepts to review:
            </span>{" "}
            {missingConcepts.join(", ")}
          </p>
        )}

        <p className="mt-4 text-xs text-gray-400">
          This feedback was generated by AI and may contain mistakes.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashboard/interviews/new"
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
        >
          Practice Again
        </Link>

        <Link
          href={`/dashboard/recommendations?interviewId=${interview.id}`}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Get Recommendations
        </Link>

        <Link
          href="/dashboard"
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}