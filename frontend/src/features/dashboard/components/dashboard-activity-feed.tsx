"use client"

import { CircleCheck, FileUp, PlusCircle } from "lucide-react"
import { useInterviews } from "@/features/interviews/hooks/use-interviews"
import { formatDate } from "@/features/interviews/services/interview-format"
import { useResumes } from "@/features/resumes/hooks/use-resumes"

const MAX_ACTIVITIES = 5

// Built from the dates on your interviews and resumes
export function DashboardActivityFeed() {
  const interviews = useInterviews()
  const resumes = useResumes()

  const activities = [
    ...(interviews.data ?? []).map((item) => ({
      id: `interview-${item.id}`,
      title: item.completed_at ? "Interview completed" : "Interview created",
      description: item.role,
      date: item.completed_at ?? item.created_at,
      icon: item.completed_at ? CircleCheck : PlusCircle,
    })),
    ...(resumes.data ?? []).map((item) => ({
      id: `resume-${item.id}`,
      title: "Resume uploaded",
      description: item.original_filename,
      date: item.created_at,
      icon: FileUp,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, MAX_ACTIVITIES)

  const isPending = interviews.isPending || resumes.isPending
  const isError = interviews.isError || resumes.isError

  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-semibold">Recent activity</h2>
      </div>

      {(isPending || isError || activities.length === 0) && (
        <p className="px-5 py-4 text-sm text-muted-foreground">
          {isError
            ? "Some activity could not be loaded."
            : isPending
              ? "Loading activity..."
              : "Nothing yet. Upload a resume or start an interview."}
        </p>
      )}

      <div className="divide-y divide-border">
        {activities.map(({ id, title, description, date, icon: Icon }) => (
          <div key={id} className="flex items-start gap-3 px-5 py-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted">
              <Icon className="size-4 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium">{title}</p>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {description} · {formatDate(date)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
