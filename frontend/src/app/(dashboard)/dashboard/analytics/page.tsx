import {
  mockAnalyticsSummary,
  mockScoreTrend,
  mockSkillPerformance,
  mockPracticeActivity,
} from "@/features/analytics/services/analytics-mock-data"

export default function AnalyticsPage() {
  const summary = mockAnalyticsSummary

  const highestScore = Math.max(
    ...mockScoreTrend.map((item) => item.score)
  )

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Performance Analytics
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Understand your interview progress and identify skills to improve.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Interviews"
          value={summary.totalInterviews.toString()}
        />

        <SummaryCard
          label="Completed"
          value={summary.completedInterviews.toString()}
        />

        <SummaryCard
          label="Average Score"
          value={`${summary.averageScore}/100`}
        />

        <SummaryCard
          label="Practice Time"
          value={summary.practiceTime}
        />
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Score Progress
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your mock score trend across recent practice sessions.
            </p>
          </div>

          <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700">
            Latest: {highestScore}/100
          </span>
        </div>

        <div className="mt-8 flex h-56 items-end gap-3 sm:gap-5">
          {mockScoreTrend.map((item) => (
            <div
              key={item.date}
              className="flex min-w-0 flex-1 flex-col items-center gap-2"
            >
              <span className="text-xs font-medium text-gray-600">
                {item.score}
              </span>

              <div className="flex h-40 w-full items-end">
                <div
                  className="w-full rounded-t-md bg-gray-900 transition-all"
                  style={{ height: `${item.score}%` }}
                  title={`${item.date}: ${item.score}`}
                />
              </div>

              <span className="text-xs text-gray-400">
                {item.date}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Skill Performance
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Sample scores by technical category.
          </p>

          <div className="mt-6 space-y-5">
            {mockSkillPerformance.map((item) => (
              <div key={item.skill}>
                <div className="mb-2 flex justify-between gap-3">
                  <span className="text-sm text-gray-700">
                    {item.skill}
                  </span>

                  <span className="text-sm font-medium text-gray-900">
                    {item.score}%
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-gray-900"
                    style={{ width: `${item.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Weekly Practice
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Sample interview activity during the week.
          </p>

          <div className="mt-6 flex h-48 items-end gap-3">
            {mockPracticeActivity.map((item) => (
              <div
                key={item.day}
                className="flex min-w-0 flex-1 flex-col items-center gap-2"
              >
                <span className="text-xs text-gray-500">
                  {item.sessions}
                </span>

                <div className="flex h-32 w-full items-end">
                  <div
                    className="w-full rounded-t-md bg-gray-900"
                    style={{
                      height: `${(item.sessions / 3) * 100}%`,
                      minHeight: item.sessions > 0 ? "8px" : "0",
                    }}
                    title={`${item.day}: ${item.sessions} sessions`}
                  />
                </div>

                <span className="text-xs text-gray-400">
                  {item.day}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <p className="text-xs text-gray-400">
        Analytics currently use sample data and will be connected to real
        interview records during backend integration.
      </p>
    </div>
  )
}

function SummaryCard({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5">
      <p className="text-sm text-gray-500">{label}</p>

      <p className="mt-3 text-2xl font-semibold text-gray-900">
        {value}
      </p>
    </div>
  )
}