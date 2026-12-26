"use client"

import { useState } from "react"

import {
  useDeleteResume,
  useProcessResume,
  useProcessState,
} from "@/features/resumes/hooks/use-resumes"
import { ApiError } from "@/lib/api/api-error"
import type { Resume, ResumeStatus } from "@/features/resumes/types/resume"

const STATUS: Record<ResumeStatus, { label: string; className: string }> = {
  uploaded: { label: "Uploaded", className: "bg-gray-100 text-gray-600" },
  processed: { label: "Text extracted", className: "bg-blue-50 text-blue-700" },
  parsed: { label: "Analyzed", className: "bg-green-50 text-green-700" },
}

// The backend types status as a plain string, so another value could arrive
const UNKNOWN_STATUS = {
  label: "Unknown status",
  className: "bg-gray-100 text-gray-600",
}

const STAGE_LABEL = {
  checking: "Checking status...",
  extracting: "Extracting text...",
  analyzing: "Analyzing with AI...",
}

export function ResumeCard({ resume }: { resume: Resume }) {
  // One mutation per card, so pending and error states stay independent
  const deleteResume = useDeleteResume()
  const [confirming, setConfirming] = useState(false)
  const processResume = useProcessResume()
  const { stage, error: processError } = useProcessState(resume.id)

  const processing = stage !== null
  const canProcess =
    resume.status === "uploaded" || resume.status === "processed"
  const unreadable =
    processError instanceof ApiError &&
    (processError.status === 422 ||
      processError.message === "Unable to read PDF file")

  const { ai_data: aiData } = resume
  const status = STATUS[resume.status] ?? UNKNOWN_STATUS
  const skills = aiData?.technical_skills ?? []
  const sections = [
    { title: "Tools", items: aiData?.tools ?? [] },
    { title: "Concepts", items: aiData?.concepts ?? [] },
    { title: "Education", items: aiData?.education ?? [] },
    { title: "Experience", items: aiData?.experience ?? [] },
    { title: "Projects", items: aiData?.projects ?? [] },
  ].filter((section) => section.items.length > 0)

  const uploadedOn = new Date(resume.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })

  const emptyMessage = !aiData
    ? "This resume has not been analyzed yet."
    : !aiData.summary && skills.length === 0 && sections.length === 0
      ? "No details were found in this resume."
      : null

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100">
            <span>PDF</span>
          </div>

          <div className="min-w-0">
            <h3 className="break-all font-medium text-gray-900">
              {resume.original_filename}
            </h3>

            <p className="mt-1 text-sm text-gray-500">Uploaded {uploadedOn}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <span
            className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${status.className}`}
          >
            {status.label}
          </span>

          {!confirming && (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              disabled={processing}
              aria-label={`Delete ${resume.original_filename}`}
              className="text-sm font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {confirming && (
        <div className="mt-4 rounded-lg bg-red-50 p-4">
          <p className="text-sm text-red-700">
            Delete this resume? Existing interviews are kept but lose their
            resume link.
          </p>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => deleteResume.mutate(resume.id)}
              disabled={deleteResume.isPending || processing}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              {deleteResume.isPending ? "Deleting..." : "Confirm"}
            </button>

            <button
              type="button"
              onClick={() => {
                deleteResume.reset()
                setConfirming(false)
              }}
              disabled={deleteResume.isPending}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>

          {deleteResume.isError && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {deleteResume.error.message}
            </p>
          )}
        </div>
      )}

      {(processing || canProcess) && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {stage ? (
            <p role="status" className="text-sm font-medium text-blue-700">
              {STAGE_LABEL[stage]}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => processResume.mutate(resume.id)}
              disabled={deleteResume.isPending}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
            >
              {processError ? "Retry" : "Analyze"}
            </button>
          )}

          {!processing && processError && (
            <p role="alert" className="text-sm text-red-600">
              {processError.message}
              {unreadable &&
                ". Delete this resume and upload a text-based PDF."}
            </p>
          )}
        </div>
      )}

      {skills.length > 0 && (
        <div className="mt-4 border-t border-gray-100 pt-4">
          <p className="mb-3 text-sm font-medium text-gray-700">
            Extracted Skills
          </p>

          <div className="flex flex-wrap gap-2">
            {skills.map((skill, index) => (
              <span
                key={`${index}-${skill}`}
                className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-700"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {aiData?.summary && (
        <p className="mt-3 text-sm text-gray-500">{aiData.summary}</p>
      )}

      {emptyMessage && (
        <p className="mt-3 text-sm text-gray-500">{emptyMessage}</p>
      )}

      {sections.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium text-gray-700">
            View details
          </summary>

          {sections.map((section) => (
            <div key={section.title} className="mt-3">
              <h4 className="text-sm font-medium text-gray-700">
                {section.title}
              </h4>

              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-500">
                {section.items.map((item, index) => (
                  <li key={`${index}-${item}`}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </details>
      )}
    </div>
  )
}
