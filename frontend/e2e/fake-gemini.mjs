// A local stand-in for the Gemini API, so tests are free and repeatable
import { createServer } from "node:http"

const PORT = 8765
const score = { score: 80, feedback: "Good answer" }

function reply(request) {
  const config = JSON.stringify(request.generationConfig ?? {})
  const prompt = JSON.stringify(request.contents ?? "")

  if (config.includes("technical_skills")) {
    return {
      summary: "Backend developer",
      technical_skills: ["Python", "PostgreSQL"],
      tools: [],
      concepts: [],
      education: [],
      experience: [],
      projects: [],
    }
  }

  if (config.includes("correctness")) {
    return {
      correctness: score,
      relevance: score,
      technical_depth: score,
      clarity: score,
      strengths: ["Clear"],
      weaknesses: [],
      missing_concepts: ["Indexes"],
      suggestions: ["Add an example"],
      improved_answer: "A better sample answer with an example",
    }
  }

  if (config.includes("general_advice")) {
    return { recommendations: [], general_advice: ["Practise aloud"] }
  }

  const count = Number(prompt.match(/exactly (\d+)/i)?.[1] ?? 5)

  return {
    questions: Array.from({ length: count }, (_, index) => ({
      question: `Practice question number ${index + 1}?`,
      topic: "Databases",
      difficulty: "Medium",
    })),
  }
}

createServer((request, response) => {
  let body = ""
  request.on("data", (chunk) => (body += chunk))
  request.on("end", () => {
    response.setHeader("Content-Type", "application/json")

    if (request.method !== "POST") return response.end("{}")

    const text = JSON.stringify(reply(JSON.parse(body)))
    response.end(
      JSON.stringify({
        candidates: [{ content: { role: "model", parts: [{ text }] } }],
      })
    )
  })
}).listen(PORT, "127.0.0.1")
