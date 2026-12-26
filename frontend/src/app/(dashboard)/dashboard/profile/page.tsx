import {
  PasswordForm,
  ProfileForm,
} from "@/features/profile/components/profile-form"

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Profile and settings
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage your account details and password.
        </p>
      </div>

      <ProfileForm />
      <PasswordForm />
    </div>
  )
}
