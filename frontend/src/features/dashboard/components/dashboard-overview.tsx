
import Link from "next/link"
import {
  ArrowRight,
  BarChart3,
  Clock3,
  FileText,
  Target,
  TrendingUp,
  Users,
} from "lucide-react"

import {
  dashboardStats,
  recentInterviews,
  skillPerformance,
} from "@/features/dashboard/services/dashboard-mock-data"

const statIcons = [Users, TrendingUp, Clock3, Target]

export function DashboardOverview() {
  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Your preparation workspace
          </p>

          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome back!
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

      <div className="rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        This dashboard currently displays sample data. Your real interview
        history and analytics will appear after backend integration.
      </div>

      <section>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat, index) => {
            const Icon = statIcons[index]

            return (
              <article
                key={stat.label}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">
                    {stat.label}
                  </p>

                  <Icon className="size-4 text-muted-foreground" />
                </div>

                <p className="mt-4 text-2xl font-semibold tracking-tight">
                  {stat.value}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {stat.change}
                </p>
              </article>
            )
          })}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-xl border border-border bg-card xl:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="font-semibold">Recent interviews</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Your latest practice sessions
              </p>
            </div>

            <Link
              href="/dashboard/interviews"
              className="text-sm font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-border">
            {recentInterviews.map((interview) => (
              <div
                key={interview.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                    <FileText className="size-5 text-muted-foreground" />
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      {interview.title}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {interview.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs">
                    {interview.status}
                  </span>

                  <span className="text-sm font-semibold tabular-nums">
                    {interview.score}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-semibold">Skill performance</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Sample scores by skill
            </p>
          </div>

          <div className="space-y-5 p-5">
            {skillPerformance.map((skill) => (
              <div key={skill.name}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm">{skill.name}</span>

                  <span className="text-xs text-muted-foreground">
                    {skill.score}%
                  </span>
                </div>

                <div
                  className="h-2 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-label={`${skill.name} sample performance`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={skill.score}
                >
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${skill.score}%` }}
                  />
                </div>
              </div>
            ))}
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
