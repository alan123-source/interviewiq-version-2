import { mockInterviewHistory } from "@/features/interviews/services/interview-history-mock-data"

export default function InterviewHistoryPage() {
  const interviews = mockInterviewHistory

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
            {interviews.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">
            {interviews.filter((item) => item.status === "completed").length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Average Score</p>
          <p className="mt-2 text-3xl font-semibold text-gray-900">
            {Math.round(
              interviews
                .filter((item) => item.status === "completed")
                .reduce((total, item, _, completed) => {
                  return total + item.score / completed.length
                }, 0)
            )}
            <span className="text-lg text-gray-400">/100</span>
          </p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Previous Sessions
        </h2>

        <div className="space-y-3">
          {interviews.map((interview) => (
            <article
              key={interview.id}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {interview.title}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {interview.role}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {interview.completedAt} · {interview.duration}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-900">
                      {interview.status === "completed"
                        ? `${interview.score}/100`
                        : "Incomplete"}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {interview.questionsAnswered}/
                      {interview.totalQuestions} answered
                    </p>
                  </div>

                  {interview.status === "completed" && (
                    <a
                      href="/dashboard/interviews/results"
                      className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                    >
                      View Results
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="text-xs text-gray-400">
        This history contains sample frontend data. Actual interview records
        will be loaded from the backend later.
      </p>
    </div>
  )
}