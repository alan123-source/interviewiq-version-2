import { ProfileForm } from "@/features/profile/components/profile-form"

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Manage your personal information and career preferences.
        </p>
      </div>

      <div className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-xl font-semibold text-gray-700">
          AM
        </div>

        <div>
          <h2 className="font-semibold text-gray-900">
            Alex Morgan
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Sample InterviewIQ user
          </p>
        </div>
      </div>

      <ProfileForm />
    </div>
  )
}