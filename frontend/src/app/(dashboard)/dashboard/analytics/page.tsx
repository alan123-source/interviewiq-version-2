import { AnalyticsOverview } from "@/features/analytics/components/analytics-overview"

export default function AnalyticsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Performance Analytics
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Understand your interview progress and identify skills to improve.
        </p>
      </div>

      <AnalyticsOverview />
    </div>
  )
}
