"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { useSession } from "../hooks/use-session"
import { AuthLoading } from "./auth-loading"

// Renders its children only for signed-in users. This is for navigation only:
// the API is what actually protects the data.
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { data: session, isError, error, isFetching, refetch } = useSession()
  const isSignedOut = session === null

  useEffect(() => {

    if (isSignedOut) {
      router.replace("/login")
    }
  }, [isSignedOut, router])

  if (session) {
    return children
  }

  // The session could not be checked, which does not mean signed out
  if (isError && !isSignedOut) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <p role="alert" className="text-sm text-destructive">
          {error.message}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <AuthLoading
        label={isSignedOut ? "Redirecting to login…" : "Checking your session…"}
      />
    </div>
  )
}
