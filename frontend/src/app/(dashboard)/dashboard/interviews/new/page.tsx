import { InterviewConfigurationForm } from "@/features/interviews/components/interview-configuration-form"

export default function NewInterviewPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          Start an Interview
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Configure a practice interview based on your career goals.
        </p>
      </div>

      <InterviewConfigurationForm />
    </div>
  )
}