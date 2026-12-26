import { Suspense } from "react"
import { LoadingState } from "@/components/shared/feedback"
import { InterviewResults } from "@/features/interviews/components/interview-results"

export default function InterviewResultsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <InterviewResults />
    </Suspense>
  )
}
