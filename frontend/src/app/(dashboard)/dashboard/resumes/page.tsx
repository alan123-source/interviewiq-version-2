"use client"

import { useSession } from "@/features/auth/hooks/use-session"
import { ResumeCard } from "@/features/resumes/components/resume-card"
import { ResumeUpload } from "@/features/resumes/components/resume-upload"
import { useResumes } from "@/features/resumes/hooks/use-resumes"

export default function ResumesPage() {
  const { data: session } = useSession()

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          My Resumes
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Upload and manage your resumes for AI-powered interview preparation.
        </p>
      </div>

      {/* The key clears any selected file when the user changes */}
      {session && <ResumeUpload key={session.user.id} />}

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Uploaded Resumes
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your resume library.
          </p>
        </div>

        <ResumeList />
      </section>
    </div>
  )
}

function ResumeList() {
  const session = useSession()

  if (session.isPending) {
    return <Skeletons />
  }

  // Signed out
  if (session.data === null) {
    return <Notice message="Please log in to see your resumes." />
  }

  // The session never loaded. A failed refetch keeps the earlier session
  if (session.data === undefined) {
    return (
      <Notice
        isError
        message={session.error?.message ?? "Unable to check your session."}
        onRetry={() => session.refetch()}
      />
    )
  }

  return <AuthenticatedResumeList />
}

// Rendered only when there is a signed-in user
function AuthenticatedResumeList() {
  const resumes = useResumes()

  // Cached data takes priority, so a failed refetch does not hide the list
  if (!resumes.data) {
    if (resumes.isError) {
      return (
        <Notice
          isError
          message={resumes.error.message}
          onRetry={() => resumes.refetch()}
        />
      )
    }

    return <Skeletons />
  }

  return (
    <div className="space-y-3">
      {resumes.isError && (
        <Notice
          isError
          message="Couldn't refresh your resumes. Showing the last loaded list."
          onRetry={() => resumes.refetch()}
        />
      )}

      {resumes.data.length === 0 ? (
        <Notice message="No resumes yet. Your uploaded resumes will appear here." />
      ) : (
        resumes.data.map((resume) => (
          <ResumeCard key={resume.id} resume={resume} />
        ))
      )}
    </div>
  )
}

function Notice({
  message,
  isError = false,
  onRetry,
}: {
  message: string
  isError?: boolean
  onRetry?: () => void
}) {
  return (
    <div
      role={isError ? "alert" : undefined}
      className="rounded-xl border border-gray-200 bg-white p-5 text-center"
    >
      <p className={`text-sm ${isError ? "text-red-600" : "text-gray-500"}`}>
        {message}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Retry
        </button>
      )}
    </div>
  )
}

function Skeletons() {
  return (
    <div role="status" aria-label="Loading resumes" className="space-y-3">
      {[0, 1].map((index) => (
        <div
          key={index}
          className="flex animate-pulse items-start gap-3 rounded-xl border border-gray-200 bg-white p-5"
        >
          <div className="h-10 w-10 shrink-0 rounded-lg bg-gray-100" />

          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/2 rounded bg-gray-100" />
            <div className="h-3 w-1/4 rounded bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  )
}
