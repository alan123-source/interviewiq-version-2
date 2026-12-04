
import { AuthPageShell } from "@/features/auth/components/auth-page-shell"
import { RegisterForm } from "@/features/auth/components/register-form"

export default function RegisterPage() {
  return (
    <AuthPageShell
      title="Create your account"
      description="Start building a more focused interview preparation routine."
      footerText="Already have an account?"
      footerLinkText="Log in"
      footerLinkHref="/login"
    >
      <RegisterForm />
    </AuthPageShell>
  )
}
