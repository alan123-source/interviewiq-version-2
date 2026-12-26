"use client"

import { useRef, useState } from "react"

import {
  useProcessResume,
  useResumes,
  useUploadResume,
} from "@/features/resumes/hooks/use-resumes"
import type { Resume } from "@/features/resumes/types/resume"
import { ApiError } from "@/lib/api/api-error"

const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_NAME_LENGTH = 255

function validate(file: File): string | null {
  if (
    !file.name.toLowerCase().endsWith(".pdf") ||
    file.type !== "application/pdf"
  ) {
    return "Please select a PDF file."
  }
  if (file.size === 0) return "The selected file is empty."
  if (file.size > MAX_FILE_SIZE) return "File size must not exceed 5 MB."
  if (file.name.length > MAX_NAME_LENGTH) {
    return "The file name must be 255 characters or fewer."
  }
  return null
}

// No response, a server error or an unreadable response: it may have been saved
function isOutcomeUnknown(error: unknown) {
  return !(error instanceof ApiError) || error.status === 0 || error.status >= 500
}

const signature = (file: File) =>
  `${file.name}:${file.size}:${file.lastModified}`

// A resume with this name that did not exist before the upload
function findNewUpload(list: Resume[], before: Set<number>, file: File) {
  // Browsers send a double quote in a file name as %22
  const names = [file.name, file.name.replace(/"/g, "%22")]

  return list.find(
    (resume) => !before.has(resume.id) && names.includes(resume.original_filename)
  )
}

export function ResumeUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  // State updates are too slow to stop a double click, so a ref does it
  const busyRef = useRef(false)
  // Uploads with an unknown outcome: the resume IDs that existed before each
  const unconfirmedRef = useRef(new Map<string, Set<number>>())

  const { refetch } = useResumes()
  const uploadResume = useUploadResume()
  const processResume = useProcessResume()

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [step, setStep] = useState<"checking" | "uploading" | null>(null)
  const [needsCheck, setNeedsCheck] = useState(false)

  const busy = step !== null

  function clearSelection() {
    setSelectedFile(null)
    setNeedsCheck(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    setError("")
    setMessage("")
    setSelectedFile(null)
    setNeedsCheck(false)

    if (!file) return

    const problem = validate(file)
    if (problem) {
      setError(problem)
      event.target.value = ""
      return
    }

    setSelectedFile(file)
  }

  // null means the list could not be loaded
  async function loadList() {
    const result = await refetch()
    return result.isError || !result.data ? null : result.data
  }

  function reportSaved(file: File) {
    unconfirmedRef.current.delete(signature(file))
    clearSelection()
    setError("")
    setMessage("Your resume was saved. Use Analyze on it below.")
  }

  // After an unknown outcome, looks for the file on the server
  async function confirmUpload(file: File, before: Set<number>) {
    setStep("checking")
    const list = await loadList()

    if (!list) {
      setNeedsCheck(true)
      setError("We couldn't confirm whether your resume was saved.")
    } else if (findNewUpload(list, before, file)) {
      reportSaved(file)
    } else {
      setNeedsCheck(false)
      setError("The upload didn't appear in your library. You can try again.")
    }
  }

  async function runExclusive(task: () => Promise<void>) {
    if (busyRef.current) return
    busyRef.current = true
    setError("")
    setMessage("")

    try {
      await task()
    } finally {
      busyRef.current = false
      setStep(null)
    }
  }

  function handleUpload() {
    const file = selectedFile
    if (!file) return

    return runExclusive(async () => {
      setStep("checking")
      const current = await loadList()

      if (!current) {
        setError("Couldn't check your library, so nothing was uploaded.")
        return
      }

      // An earlier attempt may have been saved after it was last checked
      const earlier = unconfirmedRef.current.get(signature(file))
      if (earlier && findNewUpload(current, earlier, file)) {
        reportSaved(file)
        return
      }

      const before = earlier ?? new Set(current.map((resume) => resume.id))
      let uploaded: Resume

      try {
        setStep("uploading")
        uploaded = await uploadResume.mutateAsync(file)
      } catch (uploadError) {
        if (!isOutcomeUnknown(uploadError)) {
          setError((uploadError as Error).message)
          return
        }
        unconfirmedRef.current.set(signature(file), before)
        await confirmUpload(file, before)
        return
      }

      unconfirmedRef.current.delete(signature(file))
      clearSelection()
      setMessage("Uploaded. Follow the analysis on your resume below.")
      // Not awaited: the card shows progress and errors
      processResume.mutate(uploaded.id)
    })
  }

  function handleCheckAgain() {
    const file = selectedFile
    const before = file && unconfirmedRef.current.get(signature(file))
    if (!file || !before) return

    return runExclusive(() => confirmUpload(file, before))
  }

  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
        <span className="text-xl">📄</span>
      </div>

      <h2 className="mt-4 text-lg font-semibold text-gray-900">
        Upload your resume
      </h2>

      <p className="mt-2 text-sm text-gray-500">
        Choose a PDF resume to add it to your library.
      </p>

      <p className="mt-3 text-xs text-gray-400">
        PDF format · Maximum file size: 5 MB
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFileChange}
        disabled={busy}
        className="sr-only"
        aria-label="Choose resume PDF"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={busy}
        className="mt-5 disabled:opacity-50 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
      >
        Choose PDF
      </button>

      {selectedFile && (
        <div className="mt-4">
          <p className="break-all text-sm text-gray-700">
            Selected: {selectedFile.name}
          </p>

          <button
            type="button"
            onClick={needsCheck ? handleCheckAgain : handleUpload}
            disabled={busy}
            className="mt-3 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
          >
            {step === "uploading"
              ? "Uploading..."
              : step === "checking"
                ? "Checking..."
                : needsCheck
                  ? "Check again"
                  : "Add to Library"}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="mt-4 text-sm text-gray-600">
          {message}
        </p>
      )}
    </div>
  )
}
