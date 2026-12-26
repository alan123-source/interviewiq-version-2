"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/feedback"
import { useSession } from "@/features/auth/hooks/use-session"
import {
  interviewKeys,
  useInterviewSession,
} from "@/features/interviews/hooks/use-interviews"
import { parseInterviewId } from "@/features/interviews/services/interview-format"
import { interviewService } from "@/features/interviews/services/interview-services"
import type {
  Answer,
  Interview,
  Question,
} from "@/features/interviews/types/interview"

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`
}

export function InterviewSession() {
  const interviewId = parseInterviewId(useSearchParams().get("interviewId"))
  const session = useInterviewSession(interviewId)

  if (interviewId === null) {
    return (
      <SessionNotice
        title="No interview selected"
        description="Create a new interview or resume one from your history."
      />
    )
  }

  if (session.isError) {
    return (
      <ErrorState
        title="Couldn't load this interview"
        message={session.error.message}
        onRetry={() => session.refetch()}
      />
    )
  }

  if (!session.data) {
    return <LoadingState message="Loading your interview..." />
  }

  const { interview, questions, answers } = session.data

  if (interview.status !== "in_progress") {
    return (
      <SessionNotice
        title={
          interview.status === "completed"
            ? "Interview completed"
            : "Interview closed"
        }
        description="This interview can no longer be answered."
        resultsId={
          interview.status === "completed" ? interview.id : undefined
        }
      />
    )
  }

  if (questions.length === 0) {
    return (
      <SessionNotice
        title="No questions found"
        description="This interview has no questions. Please create a new one."
      />
    )
  }

  return (
    <ActiveSession
      key={interview.id}
      interview={interview}
      questions={questions}
      initialAnswers={answers}
    />
  )
}

function SessionNotice({
  title,
  description,
  resultsId,
}: {
  title: string
  description: string
  resultsId?: number
}) {
  return (
    <div>
      <EmptyState title={title} description={description} />
      <div className="flex justify-center gap-4 text-sm font-medium underline">
        {resultsId && (
          <Link href={`/dashboard/interviews/results?interviewId=${resultsId}`}>
            View results
          </Link>
        )}
        <Link href="/dashboard/interviews/history">History</Link>
        <Link href="/dashboard/interviews/new">New interview</Link>
      </div>
    </div>
  )
}

function ActiveSession({
  interview,
  questions,
  initialAnswers,
}: {
  interview: Interview
  questions: Question[]
  initialAnswers: Answer[]
}) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const userId = useSession().data?.user.id

  const [savedAnswers, setSavedAnswers] = useState<Record<number, string>>(
    () =>
      Object.fromEntries(
        initialAnswers.map((answer) => [answer.question_id, answer.answer_text])
      )
  )
  const [answers, setAnswers] = useState(savedAnswers)
  const [currentIndex, setCurrentIndex] = useState(() => {
    const firstOpen = questions.findIndex((item) => !savedAnswers[item.id])
    return firstOpen === -1 ? questions.length - 1 : firstOpen
  })
  const [now, setNow] = useState(() => Date.now())
  const [notice, setNotice] = useState<string | null>(null)
  const [evaluating, setEvaluating] = useState<{
    current: number
    total: number
  } | null>(null)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000)

    return () => window.clearInterval(interval)
  }, [])

  // Counted from the server's start time, so a refresh does not reset it
  const elapsedSeconds = interview.started_at
    ? Math.max(
        0,
        Math.floor((now - new Date(interview.started_at).getTime()) / 1000)
      )
    : 0

  const currentQuestion = questions[currentIndex]
  const currentAnswer = answers[currentQuestion.id] ?? ""

  // Sends an answer only if it changed: the backend discards the evaluation
  // of any answer that is submitted again
  async function saveAnswer(questionId: number) {
    const text = (answers[questionId] ?? "").trim()

    if (!text || text === savedAnswers[questionId]?.trim()) return

    await interviewService.submitAnswer(interview.id, questionId, text)
    setSavedAnswers((current) => ({ ...current, [questionId]: text }))
  }

  const save = useMutation({
    mutationFn: saveAnswer,
    retry: false,
  })

  // The backend completes an interview only after every answer is evaluated.
  // Running this again continues from where a failed attempt stopped.
  const finish = useMutation({
    mutationFn: async () => {
      for (const question of questions) {
        await saveAnswer(question.id)
      }

      const pending = (await interviewService.answers(interview.id)).filter(
        (answer) => answer.evaluation_status !== "evaluated"
      )

      for (const [index, answer] of pending.entries()) {
        if (!mounted.current) return false
        setEvaluating({ current: index + 1, total: pending.length })
        await interviewService.evaluateAnswer(answer.id)
      }

      setEvaluating(null)
      await interviewService.complete(interview.id)
      return true
    },
    retry: false,
    onSuccess: (completed) => {
      if (!completed || userId === undefined) return

      queryClient.invalidateQueries({ queryKey: interviewKeys.list(userId) })
      queryClient.invalidateQueries({
        queryKey: interviewKeys.analytics(userId),
      })

      if (mounted.current) {
        router.push(
          `/dashboard/interviews/results?interviewId=${interview.id}`
        )
      }
    },
    onError: () => setEvaluating(null),
  })

  // A successful finish stays busy until the results page opens
  const busy = save.isPending || finish.isPending || finish.data === true
  const errorMessage =
    notice ?? save.error?.message ?? finish.error?.message ?? null

  function clearErrors() {
    setNotice(null)
    save.reset()
    finish.reset()
  }

  function handleAnswerChange(value: string) {
    clearErrors()
    setAnswers((current) => ({
      ...current,
      [currentQuestion.id]: value,
    }))
  }

  function moveTo(index: number) {
    clearErrors()
    save.mutate(currentQuestion.id, {
      onSuccess: () => setCurrentIndex(index),
    })
  }

  function handleNext() {
    if (currentIndex < questions.length - 1) {
      moveTo(currentIndex + 1)
      return
    }

    clearErrors()
    const unanswered = questions.findIndex((item) => !answers[item.id]?.trim())

    if (unanswered !== -1) {
      save.mutate(currentQuestion.id, {
        onSuccess: () => {
          setCurrentIndex(unanswered)
          setNotice("Answer every question before finishing the interview.")
        },
      })
      return
    }

    finish.mutate()
  }

  function handlePrevious() {
    if (currentIndex > 0) {
      moveTo(currentIndex - 1)
    }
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
          {currentQuestion.topic ?? interview.interview_type}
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
            maxLength={10000}
            disabled={busy}
            className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm leading-relaxed outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
          />

          <p className="mt-2 text-xs text-gray-400">
            Each answer is saved when you move to another question.
          </p>
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="text-sm text-red-600">
          {errorMessage}
        </p>
      )}

      {finish.isPending && (
        <p role="status" className="text-sm text-gray-500">
          {evaluating
            ? `Evaluating answer ${evaluating.current} of ${evaluating.total}...`
            : "Finishing your interview..."}{" "}
          Keep this page open.
        </p>
      )}

      <div className="flex flex-col justify-between gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handlePrevious}
          disabled={currentIndex === 0 || busy}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={busy}
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {save.isPending
            ? "Saving..."
            : finish.isPending
              ? "Finishing..."
              : currentIndex === questions.length - 1
                ? "Finish Interview"
                : "Next Question"}
        </button>
      </div>
    </div>
  )
}