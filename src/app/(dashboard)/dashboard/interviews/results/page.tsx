import { mockInterviewResult } from "@/features/interviews/services/interview-results-mock-data"

export default function InterviewResultsPage() {
  const result = mockInterviewResult

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="text-sm font-medium text-gray-500">
          Practice Interview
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
            {result.overallScore}
            <span className="text-lg text-gray-400">/100</span>
          </p>

          <p className="mt-2 text-sm text-gray-500">
            Sample evaluation score
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Questions Answered</p>

          <p className="mt-3 text-4xl font-semibold text-gray-900">
            {result.answeredQuestions}
            <span className="text-lg text-gray-400">
              /{result.totalQuestions}
            </span>
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Duration</p>

          <p className="mt-3 text-4xl font-semibold text-gray-900">
            {result.duration}
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {result.completedAt}
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Performance Breakdown
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Sample scores across interview skills.
        </p>

        <div className="mt-6 space-y-5">
          {result.categoryScores.map((item) => (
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
            {result.strengths.map((strength) => (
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
            {result.improvements.map((improvement) => (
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

        <p className="mt-3 text-sm leading-relaxed text-gray-600">
          {result.feedback}
        </p>

        <p className="mt-4 text-xs text-gray-400">
          This feedback is sample content for the frontend prototype.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <a
          href="/dashboard/interviews/new"
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
        >
          Practice Again
        </a>

        <a
          href="/dashboard"
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Back to Dashboard
        </a>
      </div>
    </div>
  )
}