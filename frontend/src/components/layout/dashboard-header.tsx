
"use client"

import { Menu } from "lucide-react"
import Link from "next/link";
import { useSession } from "@/features/auth/hooks/use-session"
interface DashboardHeaderProps {
  onMenuClick: () => void
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const { data: session } = useSession()
  const name = session?.user.name ?? "User"

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu size={20} />
        </button>

        <p className="text-sm font-medium text-slate-500">
          InterviewIQ Workspace
        </p>
      </div>
      
      <Link
          href="/dashboard/profile"
          className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-slate-100"
      >
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
          {name.charAt(0).toUpperCase()}
        </div>

        <div className="hidden sm:block">
          <p className="text-sm font-medium text-slate-800">{name}</p>
          <p className="text-xs text-slate-500">Free account</p>
        </div>
      </div>
      </Link>
    </header>
      
      
  )
}
