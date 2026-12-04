"use client"

import { useState } from "react"
import {
  interviewDifficulties,
  interviewDurations,
  interviewQuestionCounts,
  interviewTypes,
} from "@/features/interviews/services/interview-config-options"
import {useRouter} from "next/navigation"
type InterviewConfiguration = {
  targetRole: string
  interviewType: string
  difficulty: string
  duration: number
  questionCount: number
}

export function InterviewConfigurationForm() {
  const [configuration, setConfiguration] =
    useState<InterviewConfiguration>({
      targetRole: "Software Developer",
      interviewType: "technical",
      difficulty: "intermediate",
      duration: 30,
      questionCount: 10,
    })

  const [submitted, setSubmitted] = useState(false)

  function updateConfiguration(
    field: keyof InterviewConfiguration,
    value: string | number
  ) {
    setConfiguration((current) => ({
      ...current,
      [field]: value,
    }))

    setSubmitted(false)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)

    // Configuration is currently held in local UI state.
    // Session creation will be connected in the interview-session module.
  }

  const router=useRouter()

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
                  updateConfiguration("interviewType", event.target.value)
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
                  updateConfiguration("difficulty", event.target.value)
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
            <span className="font-medium capitalize text-gray-900">
              {configuration.difficulty}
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
          onClick={()=>router.push("/dashboard/interviews/session")}
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
        >
          Create Practice Session
        </button>

        {submitted && (
          <p role="status" className="mt-3 text-sm text-green-700">
            Configuration saved in this page. Session creation will be
            connected when the interview session interface is implemented.
          </p>
        )}
      </div>
    </form>
  )
}