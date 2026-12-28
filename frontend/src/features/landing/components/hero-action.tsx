"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useSession } from "@/features/auth/hooks/use-session"

export function HeroAction() {
  const signedIn = Boolean(useSession().data)

  return (
    <Link
      href={signedIn ? "/dashboard/interviews/new" : "/register"}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
    >
      Start practicing
      <ArrowRight className="size-4" />
    </Link>
  )
}
