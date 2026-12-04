
import { DashboardOverview } from "@/features/dashboard/components/dashboard-overview"
import { DashboardQuickActions } from "@/features/dashboard/components/dashboard-quick-actions"
import { DashboardActivityFeed } from "@/features/dashboard/components/dashboard-activity-feed"

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <DashboardOverview />
      <DashboardQuickActions />
      <DashboardActivityFeed />
    </div>
  )
}
