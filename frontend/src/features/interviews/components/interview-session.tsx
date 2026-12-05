"use client"

import { useEffect, useState } from "react"
import type { InterviewQuestion } from "@/features/interviews/services/interview-session-mock-data"
import { mockInterviewQuestions } from "@/features/interviews/services/interview-session-mock-data"

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`
}

export function InterviewSession() {
  const [questions] = useState<InterviewQuestion[]>(
    mockInterviewQuestions
  )
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    if (completed) return

    const interval = window.setInterval(() => {
      setElapsedSeconds((current) => current + 1)
    }, 1000)

    return () => window.clearInterval(interval)
  }, [completed])

  const currentQuestion = questions[currentIndex]
  const currentAnswer = answers[currentQuestion.id] ?? ""

  function handleAnswerChange(value: string) {
    setAnswers((current) => ({
      ...current,
      [currentQuestion.id]: value,
    }))
  }

  function handleNext() {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((current) => current + 1)
    } else {
      setCompleted(true)
    }
  }

  function handlePrevious() {
    if (currentIndex > 0) {
      setCurrentIndex((current) => current - 1)
    }
  }

  if (completed) {
    const answeredCount = Object.values(answers).filter(
      (answer) => answer.trim().length > 0
    ).length

    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-2xl text-green-700">
          ✓
        </div>

        <h1 className="mt-5 text-2xl font-semibold text-gray-900">
          Interview completed
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          You have completed this sample interview session.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-2xl font-semibold text-gray-900">
              {answeredCount}/{questions.length}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Questions answered
            </p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-2xl font-semibold text-gray-900">
              {formatTime(elapsedSeconds)}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Time taken
            </p>
          </div>
        </div>

        <p className="mt-6 text-sm text-gray-500">
          Sample session only. AI evaluation and results will be added later.
        </p>

        <a
          href="/dashboard"
          className="mt-6 inline-flex rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
        >
          Back to Dashboard
        </a>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-gray-500">
            Practice Interview
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-gray-900">
            Interview Session
          </h1>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white px-4 py-3">
          <p className="text-xs text-gray-500">Elapsed time</p>
          <p className="mt-1 font-mono text-lg font-semibold text-gray-900">
            {formatTime(elapsedSeconds)}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-gray-700">
            Question {currentIndex + 1} of {questions.length}
          </p>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
            {currentQuestion.difficulty}
          </span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-gray-900 transition-all"
            style={{
              width: `${((currentIndex + 1) / questions.length) * 100}%`,
            }}
          />
        </div>

        <p className="mt-6 text-xs font-medium uppercase tracking-wide text-gray-400">
          {currentQuestion.category}
        </p>

        <h2 className="mt-3 text-xl font-semibold leading-relaxed text-gray-900">
          {currentQuestion.question}
        </h2>

        <div className="mt-6">
          <label
            htmlFor="answer"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Your answer
          </label>

          <textarea
            id="answer"
            value={currentAnswer}
            onChange={(event) =>
              handleAnswerChange(event.target.value)
            }
            rows={8}
            placeholder="Type your answer here..."
            className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
          />

          <p className="mt-2 text-xs text-gray-400">
            Your answers are stored only in this page's temporary state.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700"
        >
          {currentIndex === questions.length - 1
            ? "Finish Interview"
            : "Next Question"}
        </button>
      </div>
    </div>
  )
}