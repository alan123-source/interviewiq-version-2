import type { User } from "@/types"

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthSession {
  user: User
}

export type AuthStatus =
  | "loading"
  | "authenticated"
  | "unauthenticated"

export interface AuthState {
  status: AuthStatus
  session: AuthSession | null
}

export interface AuthService {
  login(credentials: LoginCredentials): Promise<AuthSession>
  logout(): Promise<void>
  getSession(): Promise<AuthSession | null>
}