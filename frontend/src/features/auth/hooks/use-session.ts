"use client"

import { useQuery } from "@tanstack/react-query"

import { authService } from "../services/auth-services"

export const SESSION_QUERY_KEY = ["auth", "session"] as const

// data: AuthSession when signed in, null when signed out
export function useSession() {
  return useQuery({
    queryKey: SESSION_QUERY_KEY,
    queryFn: () => authService.getSession(),
    retry: false,
    // Notices an expired session or a logout in another tab (once stale)
    refetchOnWindowFocus: true,
  })
}
