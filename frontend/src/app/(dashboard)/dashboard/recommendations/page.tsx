import { Suspense } from "react"
import { RecommendationsView } from "@/features/recommendations/components/recommendations-view"

export default function RecommendationsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Recommendations
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Learning suggestions based on your interview results.
        </p>
      </div>

      <Suspense>
        <RecommendationsView />
      </Suspense>
    </div>
  )
}
