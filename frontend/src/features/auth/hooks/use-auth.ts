"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { authService } from "../services/auth-services"
import type {
  AuthSession,
  LoginCredentials,
  RegisterData,
} from "../types/auth"
import { SESSION_QUERY_KEY } from "./use-session"

function useSetSession() {
  const queryClient = useQueryClient()

  return async (session: AuthSession | null) => {
    // A session check that is still running must not overwrite the new value
    await queryClient.cancelQueries({ queryKey: SESSION_QUERY_KEY })

    // Never show one user's cached data to the next
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== SESSION_QUERY_KEY[0],
    })

    queryClient.setQueryData(SESSION_QUERY_KEY, session)
  }
}

export function useLogin() {
  const setSession = useSetSession()

  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      authService.login(credentials),
    onSuccess: async (session) => {
      await setSession(session)
      toast.success(`Welcome back, ${session.user.name}`)
    },
  })
}

export function useRegister() {
  const setSession = useSetSession()

  return useMutation({
    // authService.register also signs the new user in
    mutationFn: (data: RegisterData) => authService.register(data),
    onSuccess: async (session) => {
      await setSession(session)
      toast.success("Your account has been created")
    },
  })
}

export function useLogout() {
  const setSession = useSetSession()

  return useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => setSession(null),
    // The cookie is still set, so the user stays signed in
    onError: (error) => toast.error(error.message),
  })
}
