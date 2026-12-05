import { mockSkillGaps } from "@/features/skill-gap/services/skill-gap-mock-data"

export default function SkillGapPage() {
  const highPriorityCount = mockSkillGaps.filter(
    (item) => item.priority === "High"
  ).length

  const averageGap = Math.round(
    mockSkillGaps.reduce(
      (total, item) => total + (item.targetLevel - item.currentLevel),
      0
    ) / mockSkillGaps.length
  )

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Skill Gap Analysis
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Identify skills to strengthen for your target role.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm text-gray-500">Target Role</p>
            <h2 className="mt-1 text-xl font-semibold text-gray-900">
              Full Stack Developer
            </h2>
          </div>

          <span className="w-fit rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-600">
            Sample analysis
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-gray-600">
          This sample analysis compares your current skill levels with
          expected proficiency levels for your target role.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Skills Analyzed"
          value={mockSkillGaps.length.toString()}
        />

        <SummaryCard
          label="High Priority Gaps"
          value={highPriorityCount.toString()}
        />

        <SummaryCard
          label="Average Skill Gap"
          value={`${averageGap}%`}
        />
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Skill Comparison
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Current proficiency compared with the target level.
          </p>
        </div>

        <div className="space-y-4">
          {mockSkillGaps.map((item) => (
            <article
              key={item.skill}
              className="rounded-2xl border border-gray-200 bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-gray-900">
                  {item.skill}
                </h3>

                <PriorityBadge priority={item.priority} />
              </div>

              <div className="mt-5 space-y-4">
                <SkillLevelBar
                  label="Current Level"
                  value={item.currentLevel}
                />

                <SkillLevelBar
                  label="Target Level"
                  value={item.targetLevel}
                />
              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Recommended Practice
                </p>

                <p className="mt-2 text-sm leading-relaxed text-gray-700">
                  {item.recommendation}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="text-xs text-gray-400">
        Skill levels and recommendations are mock data. Actual analysis will
        use interview performance and AI-generated insights after integration.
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

function SkillLevelBar({
  label,
  value,
}: {
  label: string
  value: number
}) {
  return (
    <div>
      <div className="mb-2 flex justify-between gap-3">
        <span className="text-sm text-gray-600">{label}</span>

        <span className="text-sm font-medium text-gray-900">
          {value}%
        </span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-gray-900"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

function PriorityBadge({
  priority,
}: {
  priority: "High" | "Medium" | "Low"
}) {
  const styles = {
    High: "bg-red-50 text-red-700",
    Medium: "bg-amber-50 text-amber-700",
    Low: "bg-green-50 text-green-700",
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${styles[priority]}`}
    >
      {priority} Priority
    </span>
  )
}