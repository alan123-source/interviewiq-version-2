import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { mockApi, renderApp, USER } from "@/test/utils"
import { LoginForm } from "./login-form"
import { RegisterForm } from "./register-form"

describe("LoginForm", () => {
  it("validates before sending anything", async () => {
    const api = mockApi({})
    const { user } = renderApp(<LoginForm />)

    await user.click(screen.getByRole("button", { name: "Log in" }))

    expect(screen.getByText("Enter a valid email address")).toBeTruthy()
    expect(screen.getByText("Password is required")).toBeTruthy()
    expect(api.calls).toHaveLength(0)
  })

  async function submit(reply: Parameters<typeof mockApi>[0]) {
    mockApi(reply)
    const { user } = renderApp(<LoginForm />)
    await user.type(screen.getByLabelText("Email address"), USER.email)
    await user.type(screen.getByLabelText("Password"), "password123")
    await user.click(screen.getByRole("button", { name: "Log in" }))
  }

  it("shows the server's error", async () => {
    await submit({
      "POST /users/login": {
        status: 401,
        body: { detail: "Invalid email or password" },
      },
    })

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Invalid email or password"
    )
  })

  it("is disabled while logging in", async () => {
    await submit({ "POST /users/login": "pending" })

    const button = await screen.findByRole("button", { name: "Logging in…" })
    expect((button as HTMLButtonElement).disabled).toBe(true)
  })
})

describe("RegisterForm", () => {
  it("rejects short and mismatched passwords", async () => {
    const api = mockApi({})
    const { user } = renderApp(<RegisterForm />)

    await user.type(screen.getByLabelText("Full name"), "A")
    await user.type(screen.getByLabelText("Email address"), USER.email)
    await user.type(screen.getByLabelText("Password"), "short")
    await user.type(screen.getByLabelText("Confirm password"), "other")
    await user.click(screen.getByRole("button", { name: "Create account" }))

    expect(
      await screen.findByText("Password must contain at least 8 characters")
    ).toBeTruthy()
    expect(screen.getByText("Passwords do not match")).toBeTruthy()
    expect(api.calls).toHaveLength(0)
  })
})
