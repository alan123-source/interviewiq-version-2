
import { AuthPageShell } from "@/features/auth/components/auth-page-shell"
import { LoginForm } from "@/features/auth/components/login-form"

export default function LoginPage() {
  return (
    <AuthPageShell
      title="Welcome back"
      description="Log in to continue your interview preparation."
      footerText="Don't have an account?"
      footerLinkText="Create one"
      footerLinkHref="/register"
    >
      <LoginForm />
    </AuthPageShell>
  )
}
