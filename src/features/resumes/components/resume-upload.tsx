"use client"

import { useRef, useState } from "react"
import type { ResumeItem } from "@/features/resumes/services/resume-mock-data"

type ResumeUploadProps = {
  onUploaded: (resume: ResumeItem) => void
}

const MAX_FILE_SIZE = 5 * 1024 * 1024

export function ResumeUpload({ onUploaded }: ResumeUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState("")
  const [uploading, setUploading] = useState(false)

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]

    setError("")
    setSelectedFile(null)

    if (!file) return

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf")

    if (!isPdf) {
      setError("Please select a PDF file.")
      event.target.value = ""
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 5 MB.")
      event.target.value = ""
      return
    }

    setSelectedFile(file)
  }

  function handleUpload() {
    if (!selectedFile) return

    setUploading(true)
    setError("")

    // Mock upload: no file is sent to the backend.
    const newResume: ResumeItem = {
      id: `resume-${Date.now()}`,
      fileName: selectedFile.name,
      uploadedAt: new Date().toISOString().slice(0, 10),
      fileSize:
        selectedFile.size < 1024 * 1024
          ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`
          : `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`,
      status: "uploaded",
      skills: [],
      summary: "Mock upload completed. Resume analysis is not available yet.",
    }

    onUploaded(newResume)
    setSelectedFile(null)
    setUploading(false)

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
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
        className="sr-only"
        aria-label="Choose resume PDF"
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="mt-5 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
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
            onClick={handleUpload}
            disabled={uploading}
            className="mt-3 rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Add to Library"}
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <p role="status" className="mt-3 text-xs text-gray-400">
        This is a frontend mock upload. Files are not stored on a server.
      </p>
    </div>
  )
}