import { expect, test } from "@playwright/test"

// The smallest PDF that has text which can be extracted
function makePdf(text: string): Buffer {
  const stream = `BT /F1 12 Tf 50 700 Td (${text}) Tj ET`
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ]
  let pdf = "%PDF-1.4\n"
  const offsets = objects.map((body, index) => {
    const offset = pdf.length
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`
    return offset
  })
  const xref = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("")
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`

  return Buffer.from(pdf)
}

test("register, practise an interview and review the results", async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`
  const password = "password123"

  await test.step("register", async () => {
    await page.goto("/register")
    await page.getByLabel("Full name").fill("Asha Test")
    await page.getByLabel("Email address").fill(email)
    await page.getByLabel("Password", { exact: true }).fill(password)
    await page.getByLabel("Confirm password", { exact: true }).fill(password)
    await page.getByRole("button", { name: "Create account" }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  await test.step("log out and log in", async () => {
    await page.getByRole("button", { name: /log ?out/i }).click()
    await expect(page).toHaveURL(/\/login/)
    await page.getByLabel("Email address").fill(email)
    await page.getByLabel("Password", { exact: true }).fill(password)
    await page.getByRole("button", { name: "Log in" }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  await test.step("upload and analyse a resume", async () => {
    await page.goto("/dashboard/resumes")
    await page.getByLabel("Choose resume PDF").setInputFiles({
      name: "resume.pdf",
      mimeType: "application/pdf",
      buffer: makePdf("Python and PostgreSQL developer"),
    })
    await page.getByRole("button", { name: "Add to Library" }).click()
    await expect(page.getByText("Analyzed")).toBeVisible()
    await expect(page.getByText("PostgreSQL", { exact: true })).toBeVisible()
  })

  await test.step("create an interview from the resume", async () => {
    await page.goto("/dashboard/interviews/new")
    await page.getByLabel("Resume (optional)").selectOption({ label: "resume.pdf" })
    await page.getByLabel("Number of questions").selectOption("5")
    await page.getByRole("button", { name: "Create Practice Session" }).click()
    await expect(page).toHaveURL(/session\?interviewId=\d+/)
  })

  await test.step("answer every question", async () => {
    for (let number = 1; number <= 5; number++) {
      await expect(page.getByText(`Question ${number} of 5`)).toBeVisible()
      await page.getByLabel("Your answer").fill(`My answer number ${number}`)
      await page
        .getByRole("button", { name: number < 5 ? "Next Question" : "Finish Interview" })
        .click()
    }
  })

  await test.step("see results, history, dashboard and recommendations", async () => {
    await expect(page).toHaveURL(/results\?interviewId=\d+/, { timeout: 30_000 })
    await expect(page.getByText("80").first()).toBeVisible()

    await page.getByRole("link", { name: "Get Recommendations" }).click()
    await page.getByRole("button", { name: "Show recommendations" }).click()
    await expect(page.getByText("Practise aloud")).toBeVisible()

    await page.goto("/dashboard/interviews/history")
    await expect(page.getByRole("link", { name: "View Results" })).toBeVisible()

    await page.goto("/dashboard")
    await expect(page.getByText("Welcome back, Asha Test!")).toBeVisible()
    await expect(page.getByText("80/100").first()).toBeVisible()

    await page.goto("/dashboard/skill-gap")
    await expect(page.getByText(/Indexes/)).toBeVisible()
  })
})
