"use client"

import { useEffect, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { useSession } from "../hooks/use-session"
import { AuthLoading } from "./auth-loading"

// For login and register: sends signed-in users to the dashboard. This also
// handles navigation after a successful login or registration.
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  useEffect(() => {
    if (session) {
      router.replace("/dashboard")
    }
  }, [session, router])

  if (isPending) {
    return <AuthLoading label="Checking your session…" />
  }

  if (session) {
    return <AuthLoading label="Opening your dashboard…" />
  }

  // Signed out, or the check failed: the form stays usable
  return children
}
