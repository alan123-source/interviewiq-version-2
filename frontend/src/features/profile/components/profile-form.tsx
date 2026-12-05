"use client"

import { useState } from "react"
import type { UserProfileData } from "@/features/profile/services/profile-mock-data"
import { mockUserProfile } from "@/features/profile/services/profile-mock-data"

export function ProfileForm() {
  const [profile, setProfile] = useState<UserProfileData>(mockUserProfile)
  const [saved, setSaved] = useState(false)

  function handleChange(
    field: keyof UserProfileData,
    value: string
  ) {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }))

    setSaved(false)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // Mock save only. Real API integration comes later.
    setSaved(true)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Personal Information
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your basic account details.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Full name
            </label>

            <input
              id="fullName"
              value={profile.fullName}
              onChange={(event) =>
                handleChange("fullName", event.target.value)
              }
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email address
            </label>

            <input
              id="email"
              type="email"
              value={profile.email}
              readOnly
              className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500"
            />

            <p className="mt-1 text-xs text-gray-400">
              Email changes will be handled through account settings.
            </p>
          </div>

          <div>
            <label
              htmlFor="targetRole"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Target role
            </label>

            <input
              id="targetRole"
              value={profile.targetRole}
              onChange={(event) =>
                handleChange("targetRole", event.target.value)
              }
              placeholder="e.g. Backend Developer"
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="experienceLevel"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Experience level
            </label>

            <select
              id="experienceLevel"
              value={profile.experienceLevel}
              onChange={(event) =>
                handleChange("experienceLevel", event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
            >
              <option value="Student">Student</option>
              <option value="Entry Level">Entry Level</option>
              <option value="Junior">Junior</option>
              <option value="Mid Level">Mid Level</option>
              <option value="Senior">Senior</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="bio"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            About you
          </label>

          <textarea
            id="bio"
            value={profile.bio}
            onChange={(event) =>
              handleChange("bio", event.target.value)
            }
            rows={4}
            maxLength={500}
            placeholder="Write a short introduction..."
            className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {profile.bio.length}/500
          </p>
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <p
          role="status"
          className="text-sm text-green-700"
        >
          {saved ? "Sample profile changes saved locally." : ""}
        </p>

        <button
          type="submit"
          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
        >
          Save Changes
        </button>
      </div>
    </form>
  )
}