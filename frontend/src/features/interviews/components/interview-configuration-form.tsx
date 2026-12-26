"use client"

import { useState } from "react"
import {
  interviewDifficulties,
  interviewDurations,
  interviewQuestionCounts,
  interviewTypes,
} from "@/features/interviews/services/interview-config-options"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useResumes } from "@/features/resumes/hooks/use-resumes"
import { useCreateInterview } from "@/features/interviews/hooks/use-interviews"
import type {
  InterviewDifficulty,
  InterviewType,
} from "@/features/interviews/types/interview"

type InterviewConfiguration = {
  targetRole: string
  interviewType: InterviewType
  difficulty: InterviewDifficulty
  resumeId: number | null
  duration: number
  questionCount: number
}

export function InterviewConfigurationForm() {
  const [configuration, setConfiguration] =
    useState<InterviewConfiguration>({
      targetRole: "Software Developer",
      interviewType: "Technical",
      difficulty: "Medium",
      resumeId: null,
      duration: 30,
      questionCount: 10,
    })

  const [roleError, setRoleError] = useState<string | null>(null)
  const router = useRouter()
  const resumes = useResumes()
  const createInterview = useCreateInterview()

  // Questions can only use a resume whose text has been extracted
  const usableResumes =
    resumes.data?.filter((resume) => resume.status !== "uploaded") ?? []
  const selectedResume = usableResumes.find(
    (resume) => resume.id === configuration.resumeId
  )

  function updateConfiguration<Field extends keyof InterviewConfiguration>(
    field: Field,
    value: InterviewConfiguration[Field]
  ) {
    setConfiguration((current) => ({
      ...current,
      [field]: value,
    }))

    setRoleError(null)
    createInterview.reset()
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (createInterview.isPending) return

    const role = configuration.targetRole.trim()
    if (role.length < 2) {
      setRoleError("Enter a target role of at least 2 characters.")
      return
    }

    createInterview.mutate(
      {
        role,
        difficulty: configuration.difficulty,
        interview_type: configuration.interviewType,
        resume_id: selectedResume?.id ?? null,
        total_questions: configuration.questionCount,
      },
      {
        onSuccess: (interview) =>
          router.push(
            `/dashboard/interviews/session?interviewId=${interview.id}`
          ),
      }
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Interview Setup
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Customize your practice session.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label
              htmlFor="targetRole"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Target role
            </label>

            <input
              id="targetRole"
              value={configuration.targetRole}
              onChange={(event) =>
                updateConfiguration("targetRole", event.target.value)
              }
              required
              maxLength={100}
              placeholder="e.g. Backend Developer"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="resume"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Resume (optional)
            </label>

            <select
              id="resume"
              value={selectedResume?.id ?? ""}
              onChange={(event) =>
                updateConfiguration(
                  "resumeId",
                  event.target.value ? Number(event.target.value) : null
                )
              }
              disabled={resumes.isPending}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">
                {resumes.isPending ? "Loading resumes..." : "No resume"}
              </option>
              {usableResumes.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.original_filename}
                </option>
              ))}
            </select>

            {resumes.isError && (
              <p role="alert" className="mt-2 text-xs text-red-600">
                Could not load your resumes.{" "}
                <button
                  type="button"
                  onClick={() => resumes.refetch()}
                  className="underline"
                >
                  Try again
                </button>
              </p>
            )}

            {resumes.data && usableResumes.length === 0 && (
              <p className="mt-2 text-xs text-gray-500">
                No processed resume yet.{" "}
                <Link href="/dashboard/resumes" className="underline">
                  Add or process one
                </Link>{" "}
                to get questions based on it.
              </p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="interviewType"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Interview type
              </label>

              <select
                id="interviewType"
                value={configuration.interviewType}
                onChange={(event) =>
                  updateConfiguration(
                    "interviewType",
                    event.target.value as InterviewType
                  )
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
              >
                {interviewTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="difficulty"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Difficulty
              </label>

              <select
                id="difficulty"
                value={configuration.difficulty}
                onChange={(event) =>
                  updateConfiguration(
                    "difficulty",
                    event.target.value as InterviewDifficulty
                  )
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
              >
                {interviewDifficulties.map((difficulty) => (
                  <option
                    key={difficulty.value}
                    value={difficulty.value}
                  >
                    {difficulty.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="duration"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Duration
              </label>

              <select
                id="duration"
                value={configuration.duration}
                onChange={(event) =>
                  updateConfiguration("duration", Number(event.target.value))
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
              >
                {interviewDurations.map((duration) => (
                  <option key={duration} value={duration}>
                    {duration} minutes
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="questionCount"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Number of questions
              </label>

              <select
                id="questionCount"
                value={configuration.questionCount}
                onChange={(event) =>
                  updateConfiguration(
                    "questionCount",
                    Number(event.target.value)
                  )
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm"
              >
                {interviewQuestionCounts.map((count) => (
                  <option key={count} value={count}>
                    {count} questions
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-gray-50 p-6">
        <h3 className="font-semibold text-gray-900">
          Session Summary
        </h3>

        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <p className="text-gray-600">
            Role:{" "}
            <span className="font-medium text-gray-900">
              {configuration.targetRole || "Not selected"}
            </span>
          </p>

          <p className="text-gray-600">
            Type:{" "}
            <span className="font-medium text-gray-900">
              {interviewTypes.find(
                (type) => type.value === configuration.interviewType
              )?.label}
            </span>
          </p>

          <p className="text-gray-600">
            Difficulty:{" "}
            <span className="font-medium text-gray-900">
              {interviewDifficulties.find(
                (difficulty) => difficulty.value === configuration.difficulty
              )?.label}
            </span>
          </p>

          <p className="text-gray-600">
            Duration:{" "}
            <span className="font-medium text-gray-900">
              {configuration.duration} minutes
            </span>
          </p>

          <p className="text-gray-600">
            Questions:{" "}
            <span className="font-medium text-gray-900">
              {configuration.questionCount}
            </span>
          </p>
        </div>
      </section>

      <div>
        <button
          type="submit"
          disabled={createInterview.isPending}
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {createInterview.isPending
            ? "Generating questions..."
            : "Create Practice Session"}
        </button>

        {(roleError || createInterview.error) && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {roleError ?? createInterview.error?.message}
          </p>
        )}
      </div>
    </form>
  )
}