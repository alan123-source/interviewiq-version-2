import type {
  AuthService,
  LoginCredentials,
  AuthSession,
} from "../types/auth"

export const authService: AuthService = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    void credentials
    throw new Error("Authentication service is not connected yet.")
  },

  async logout(): Promise<void> {
    throw new Error("Authentication service is not connected yet.")
  },

  async getSession(): Promise<AuthSession | null> {
    throw new Error("Authentication service is not connected yet.")
  },
}