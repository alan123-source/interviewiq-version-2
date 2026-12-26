import { ApiError } from "@/lib/api/api-error"
import { apiClient } from "@/lib/api/client"

import type {
  AuthService,
  LoginCredentials,
  RegisterData,
  AuthSession,
  AuthUser,
} from "../types/auth"

export const authService: AuthService = {
  async register({ name, email, password }: RegisterData): Promise<AuthSession> {
    // Fields are listed so that extras such as confirmPassword are not sent
    await apiClient<AuthUser>("/users/", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    })

    try {
      return await authService.login({ email, password })
    } catch (error) {
      throw new ApiError(
        "Your account was created, but we couldn't sign you in. Please log in.",
        error instanceof ApiError ? error.status : 0,
        { accountCreated: true, cause: error }
      )
    }
  },

  async login({ email, password }: LoginCredentials): Promise<AuthSession> {
    // The JWT arrives in an HttpOnly cookie; the body is only the user
    const user = await apiClient<AuthUser>("/users/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })

    return { user }
  },

  async logout(): Promise<void> {
    await apiClient<void>("/users/logout", { method: "POST" })
  },

  async getSession(): Promise<AuthSession | null> {
    try {
      const user = await apiClient<AuthUser>("/users/me")

      return { user }
    } catch (error) {
      const isSignedOut =
        error instanceof ApiError &&
        (error.status === 401 ||
          (error.status === 403 && error.message === "Inactive user"))

      if (isSignedOut) {
        return null
      }

      throw error
    }
  },
}
