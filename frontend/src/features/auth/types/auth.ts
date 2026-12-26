export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  password: string
}

// The signed-in user, exactly as returned by the backend (UserResponse schema).
// This is not the profile model in "@/types", which has more fields.
export interface AuthUser {
  id: number
  name: string
  email: string
  is_active: boolean
}

export interface AuthSession {
  user: AuthUser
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
  register(data: RegisterData): Promise<AuthSession>
  login(credentials: LoginCredentials): Promise<AuthSession>
  logout(): Promise<void>
  getSession(): Promise<AuthSession | null>
}
