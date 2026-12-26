
import { AuthPageShell } from "@/features/auth/components/auth-page-shell"
import { GuestGuard } from "@/features/auth/components/guest-guard"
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
      <GuestGuard>
        <RegisterForm />
      </GuestGuard>
    </AuthPageShell>
  )
}
