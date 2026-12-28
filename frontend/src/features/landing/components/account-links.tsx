"use client"

import Link from "next/link"
import { useSession } from "@/features/auth/hooks/use-session"

const PRIMARY =
  "rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"

// Signed-out visitors and signed-in users get different actions
export function AccountLinks({
  className,
  onNavigate,
}: {
  className: string
  onNavigate?: () => void
}) {
  const signedIn = Boolean(useSession().data)

  return (
    <div className={className}>
      {signedIn ? (
        <Link href="/dashboard" onClick={onNavigate} className={PRIMARY}>
          Go to dashboard
        </Link>
      ) : (
        <>
          <Link
            href="/login"
            onClick={onNavigate}
            className="rounded-lg px-4 py-2.5 text-center text-sm font-medium transition-colors hover:bg-muted"
          >
            Log in
          </Link>
          <Link href="/register" onClick={onNavigate} className={PRIMARY}>
            Get started
          </Link>
        </>
      )}
    </div>
  )
}
