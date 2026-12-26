import { Suspense } from "react"
import { LoadingState } from "@/components/shared/feedback"
import { InterviewSession } from "@/features/interviews/components/interview-session"

export default function InterviewSessionPage() {
  return (
    <div className="py-2">
      <Suspense fallback={<LoadingState />}>
        <InterviewSession />
      </Suspense>
    </div>
  )
}
