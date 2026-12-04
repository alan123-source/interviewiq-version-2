"use client"

import {useState} from "react"
import {ResumeUpload} from "@/features/resumes/components/resume-upload"

import {
  mockResumes,
  type ResumeItem,
} from "@/features/resumes/services/resume-mock-data"

export default function ResumesPage() {

    const [resumes,setResumes]=useState<ResumeItem[]>(mockResumes)
    function handleResumeUploaded(resume:ResumeItem){
        setResumes((current)=>[resume, ...current])
    }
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

     <ResumeUpload onUploaded={handleResumeUploaded}/>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Uploaded Resumes
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Your resume library.
          </p>
        </div>

        <div className="space-y-3">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                    <span>PDF</span>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900">
                      {resume.fileName}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {resume.fileSize} · Uploaded{" "}
                      {resume.uploadedAt}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                    resume.status === "analyzed"
                      ? "bg-green-50 text-green-700"
                      : resume.status === "processing"
                        ? "bg-blue-50 text-blue-700"
                        : resume.status === "failed"
                          ? "bg-red-50 text-red-700"
                          : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {resume.status.charAt(0).toUpperCase() +
                    resume.status.slice(1)}
                </span>
              </div>

              {resume.skills.length > 0 && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <p className="mb-3 text-sm font-medium text-gray-700">
                    Extracted Skills
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {resume.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-gray-100 px-2.5 py-1 text-xs text-gray-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-3 text-sm text-gray-500">
                {resume.summary}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}