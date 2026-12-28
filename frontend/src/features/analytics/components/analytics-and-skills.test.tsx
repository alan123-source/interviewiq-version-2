import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { SkillGapView } from "@/features/skill-gap/components/skill-gap-view"
import { mockApi, renderApp } from "@/test/utils"
import { AnalyticsOverview } from "./analytics-overview"

const EMPTY = {
  overview: {
    total_interviews: 0,
    completed_interviews: 0,
    average_score: 0,
    best_score: 0,
    total_evaluated_answers: 0,
  },
  score_trends: [],
  topic_performance: [],
  criteria_performance: [],
  interview_type_performance: [],
  difficulty_performance: [],
}

describe("AnalyticsOverview", () => {
  it("shows loading", () => {
    mockApi({ "GET /analytics/interviews": "pending" })
    renderApp(<AnalyticsOverview />)

    expect(screen.getByRole("status").textContent).toContain("Loading")
  })

  it("shows an error and can retry", async () => {
    mockApi({
      "GET /analytics/interviews": [
        { status: 500, body: { detail: "Server trouble" } },
        { body: EMPTY },
      ],
    })
    const { user } = renderApp(<AnalyticsOverview />)

    expect(await screen.findByText("Server trouble")).toBeTruthy()
    await user.click(screen.getByRole("button", { name: "Try again" }))

    expect(await screen.findByText("No scores yet")).toBeTruthy()
  })
})

describe("SkillGapView", () => {
  it("lists topics with concepts to review", async () => {
    mockApi({
      "GET /analytics/skill-gaps": {
        body: {
          target_score: 70,
          skills: [
            {
              topic: "Databases",
              average_score: 40,
              evaluated_answers: 2,
              gap: 30,
              priority: "High",
              missing_concepts: ["Indexes", "Joins"],
            },
          ],
        },
      },
    })
    renderApp(<SkillGapView />)

    expect(await screen.findByText("Databases")).toBeTruthy()
    expect(screen.getByText("High priority")).toBeTruthy()
    expect(screen.getByText(/Indexes, Joins/)).toBeTruthy()
  })

  it("shows an empty state", async () => {
    mockApi({
      "GET /analytics/skill-gaps": { body: { target_score: 70, skills: [] } },
    })
    renderApp(<SkillGapView />)

    expect(await screen.findByText("No results yet")).toBeTruthy()
  })
})
