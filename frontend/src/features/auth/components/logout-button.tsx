"use client"

import { LogOut } from "lucide-react"

import { useLogout } from "../hooks/use-auth"

export function LogoutButton() {
  const logout = useLogout()

  return (
    <button
      type="button"
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <LogOut size={18} />
      {logout.isPending ? "Logging out…" : "Log out"}
    </button>
  )
}
