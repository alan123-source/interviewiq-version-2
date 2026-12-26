"use client"

import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import {
  SESSION_QUERY_KEY,
  useSession,
} from "@/features/auth/hooks/use-session"
import type { AuthUser } from "@/features/auth/types/auth"
import { profileService } from "../services/profile-services"

const INPUT =
  "mt-2 block w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring read-only:bg-muted read-only:text-muted-foreground"

export function ProfileForm() {
  const user = useSession().data?.user

  if (!user) return null

  // Keyed, so that the form starts over if another user signs in
  return <DetailsForm key={user.id} user={user} />
}

function DetailsForm({ user }: { user: AuthUser }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(user.name)
  const save = useMutation({
    mutationFn: (value: string) => profileService.update(value),
    onSuccess: (updated) =>
      queryClient.setQueryData(SESSION_QUERY_KEY, { user: updated }),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    save.mutate(name.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border bg-card p-6">
      <h2 className="text-lg font-semibold">Personal information</h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Full name
          <input
            className={INPUT}
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              save.reset()
            }}
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
          />
        </label>

        <label className="text-sm font-medium">
          Email address
          <input className={INPUT} value={user.email} readOnly type="email" />
        </label>
      </div>

      <Status
        error={save.error}
        success={save.isSuccess ? "Profile saved." : null}
      />

      <Button type="submit" disabled={save.isPending || name.trim().length < 2}>
        {save.isPending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  )
}

export function PasswordForm() {
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [confirm, setConfirm] = useState("")
  const [mismatch, setMismatch] = useState(false)
  const change = useMutation({
    mutationFn: () => profileService.changePassword(current, next),
    onSuccess: () => {
      setCurrent("")
      setNext("")
      setConfirm("")
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setMismatch(next !== confirm)
    if (next === confirm) change.mutate()
  }

  const fields = [
    { label: "Current password", value: current, set: setCurrent, auto: "current-password", min: 1 },
    { label: "New password", value: next, set: setNext, auto: "new-password", min: 8 },
    { label: "Confirm new password", value: confirm, set: setConfirm, auto: "new-password", min: 8 },
  ]

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border bg-card p-6">
      <h2 className="text-lg font-semibold">Change password</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        This signs you out everywhere else.
      </p>

      <div className="mt-4 max-w-sm space-y-4">
        {fields.map((field) => (
          <label key={field.label} className="block text-sm font-medium">
            {field.label}
            <input
              type="password"
              className={INPUT}
              value={field.value}
              onChange={(event) => {
                field.set(event.target.value)
                setMismatch(false)
                change.reset()
              }}
              required
              minLength={field.min}
              maxLength={128}
              autoComplete={field.auto}
            />
          </label>
        ))}
      </div>

      <Status
        error={mismatch ? new Error("New passwords do not match.") : change.error}
        success={change.isSuccess ? "Password changed." : null}
      />

      <Button type="submit" disabled={change.isPending}>
        {change.isPending ? "Changing..." : "Change password"}
      </Button>
    </form>
  )
}

function Status({
  error,
  success,
}: {
  error: Error | null
  success: string | null
}) {
  return (
    <p
      role={error ? "alert" : "status"}
      className={`my-3 min-h-5 text-sm ${error ? "text-red-600" : "text-green-700"}`}
    >
      {error?.message ?? success}
    </p>
  )
}
