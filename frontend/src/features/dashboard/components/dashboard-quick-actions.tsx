
import Link from "next/link"
import {
  FileUp,
  PlayCircle,
  ChartNoAxesCombined,
  UserRound,
  ArrowRight,
} from "lucide-react"

const quickActions = [
  {
    title: "Upload resume",
    description: "Add or update your resume",
    href: "/dashboard/resumes",
    icon: FileUp,
  },
  {
    title: "Start interview",
    description: "Practice with tailored questions",
    href: "/dashboard/interviews/new",
    icon: PlayCircle,
  },
  {
    title: "View analytics",
    description: "Explore your performance",
    href: "/dashboard/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    title: "Update profile",
    description: "Manage your personal details",
    href: "/dashboard/profile",
    icon: UserRound,
  },
]

export function DashboardQuickActions() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Quick actions</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Continue with your preparation
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {quickActions.map((action) => {
          const Icon = action.icon

          return (
            <Link
              key={action.title}
              href={action.href}
              className="group rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/30"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>

                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </div>

              <h3 className="mt-4 text-sm font-semibold">
                {action.title}
              </h3>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {action.description}
              </p>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
