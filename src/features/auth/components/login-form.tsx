
"use client"

import { useState } from "react"
import Link from "next/link"
import { z } from "zod"
import { Eye, EyeOff } from "lucide-react"

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginForm() {
  const [values, setValues] = useState<LoginFormValues>({
    email: "",
    password: "",
  })

  const [errors, setErrors] = useState<
    Partial<Record<keyof LoginFormValues, string>>
  >({})

  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  function handleChange(
    field: keyof LoginFormValues,
    value: string
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }))

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }))

    setIsSubmitted(false)
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const result = loginSchema.safeParse(values)

    if (!result.success) {
      const nextErrors: Partial<
        Record<keyof LoginFormValues, string>
      > = {}

      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof LoginFormValues

        if (!nextErrors[field]) {
          nextErrors[field] = issue.message
        }
      })

      setErrors(nextErrors)
      return
    }

    setErrors({})
    setIsSubmitted(true)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium"
        >
          Email address
        </label>

        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(event) =>
            handleChange("email", event.target.value)
          }
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
        />

        {errors.email && (
          <p id="email-error" className="mt-1.5 text-sm text-destructive">
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label
            htmlFor="password"
            className="text-sm font-medium"
          >
            Password
          </label>

          <Link
            href="/forgot-password"
            className="text-xs font-medium text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={values.password}
            onChange={(event) =>
              handleChange("password", event.target.value)
            }
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? "password-error" : undefined
            }
            className="h-11 w-full rounded-lg border border-input bg-background px-3 pr-11 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
          />

          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>

        {errors.password && (
          <p
            id="password-error"
            className="mt-1.5 text-sm text-destructive"
          >
            {errors.password}
          </p>
        )}
      </div>

      <button
        type="submit"
        className="h-11 w-full rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
      >
        Log in
      </button>

      {isSubmitted && (
        <div
          role="status"
          className="rounded-lg border border-border bg-muted/50 p-3 text-sm text-muted-foreground"
        >
          Form validation passed. Authentication will be connected
          to the backend during the integration phase.
        </div>
      )}
    </form>
  )
}
