
import {
  FileCheck,
  MessageSquare,
  TrendingUp,
} from "lucide-react"

const activities = [
  {
    id: "activity-1",
    title: "Interview completed",
    description: "Frontend Developer practice session",
    time: "Sample activity",
    icon: MessageSquare,
  },
  {
    id: "activity-2",
    title: "Resume analysis reviewed",
    description: "Skills and experience summary",
    time: "Sample activity",
    icon: FileCheck,
  },
  {
    id: "activity-3",
    title: "Performance reviewed",
    description: "Your interview feedback was viewed",
    time: "Sample activity",
    icon: TrendingUp,
  },
]

export function DashboardActivityFeed() {
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">Recent activity</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          A snapshot of your preparation
        </p>
      </div>

      <div className="divide-y divide-border">
        {activities.map((activity) => {
          const Icon = activity.icon

          return (
            <div
              key={activity.id}
              className="flex items-start gap-3 px-5 py-4"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Icon className="size-4 text-muted-foreground" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {activity.title}
                </p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {activity.description}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {activity.time}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
