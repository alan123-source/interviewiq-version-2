import { screen, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { RecommendationsView } from "@/features/recommendations/components/recommendations-view"
import { mockApi, renderApp } from "@/test/utils"
import { InterviewConfigurationForm } from "./interview-configuration-form"
import { InterviewHistory } from "./interview-history"

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

const interview = (id: number) => ({
  id,
  user_id: 1,
  resume_id: null,
  role: `Role ${id}`,
  difficulty: "Easy",
  interview_type: "HR",
  status: "completed",
  total_questions: 1,
  created_at: "2026-01-01T00:00:00Z",
  started_at: "2026-01-01T00:00:00Z",
  completed_at: "2026-01-01T00:10:00Z",
})

const ANALYTICS = {
  overview: {
    total_interviews: 11,
    completed_interviews: 11,
    average_score: 0,
    best_score: 0,
    total_evaluated_answers: 0,
  },
  score_trends: [],
}

describe("InterviewConfigurationForm", () => {
  it("requires a target role", async () => {
    const api = mockApi({ "GET /resumes/": { body: [] } })
    const { user } = renderApp(<InterviewConfigurationForm />)

    await user.clear(screen.getByLabelText("Target role"))
    await user.type(screen.getByLabelText("Target role"), "a")
    await user.click(
      screen.getByRole("button", { name: "Create Practice Session" })
    )

    expect(screen.getByRole("alert").textContent).toContain("at least 2")
    expect(api.to("POST /interviews/")).toHaveLength(0)
  })

  it("shows an AI failure", async () => {
    mockApi({
      "GET /resumes/": { body: [] },
      "POST /interviews/": {
        status: 504,
        body: { detail: "Unable to generate interview questions using AI" },
      },
    })
    const { user } = renderApp(<InterviewConfigurationForm />)

    await user.click(
      screen.getByRole("button", { name: "Create Practice Session" })
    )

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Unable to generate interview questions"
    )
  })
})

describe("InterviewHistory", () => {
  it("asks for the next page", async () => {
    const api = mockApi({
      "GET /interviews/": [
        { body: Array.from({ length: 11 }, (_, index) => interview(index + 1)) },
        { body: [interview(11)] },
      ],
      "GET /analytics/interviews": { body: ANALYTICS },
    })
    const { user } = renderApp(<InterviewHistory />)

    await screen.findByText("Role 1 Practice")
    expect(screen.queryByText("Role 11 Practice")).toBeNull()
    await user.click(screen.getByRole("button", { name: "Next" }))

    expect(await screen.findByText("Role 11 Practice")).toBeTruthy()
    const query = api.to("GET /interviews/")[1].url.searchParams
    expect([query.get("limit"), query.get("offset")]).toEqual(["11", "10"])
  })
})

describe("RecommendationsView", () => {
  it("calls the AI only when asked", async () => {
    const api = mockApi({
      "GET /interviews/": { body: [interview(1)] },
      "GET /interviews/1/recommendations": {
        body: {
          interview_id: 1,
          overall_score: 80,
          recommendations: [],
          general_advice: ["Practise aloud"],
        },
      },
    })
    const { user } = renderApp(<RecommendationsView />)

    const button = await screen.findByRole("button", {
      name: "Show recommendations",
    })
    expect(api.to("GET /interviews/1/recommendations")).toHaveLength(0)
    await user.click(button)

    expect(await screen.findByText("Practise aloud")).toBeTruthy()
    await waitFor(() =>
      expect(api.to("GET /interviews/1/recommendations")).toHaveLength(1)
    )
  })
})
