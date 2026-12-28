import { fireEvent, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { mockApi, renderApp } from "@/test/utils"
import { ResumeUpload } from "./resume-upload"

function pick(file: File) {
  fireEvent.change(screen.getByLabelText("Choose resume PDF"), {
    target: { files: [file] },
  })
}

describe("ResumeUpload", () => {
  it.each([
    [new File(["x"], "cv.txt", { type: "text/plain" }), "Please select a PDF file."],
    [new File([], "cv.pdf", { type: "application/pdf" }), "The selected file is empty."],
    [
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], "cv.pdf", {
        type: "application/pdf",
      }),
      "File size must not exceed 5 MB.",
    ],
  ])("rejects an unusable file", (file, message) => {
    mockApi({ "GET /resumes/": { body: [] } })
    renderApp(<ResumeUpload />)

    pick(file)

    expect(screen.getByRole("alert").textContent).toBe(message)
    expect(screen.queryByRole("button", { name: "Add to Library" })).toBeNull()
  })

  it("shows why the server refused the upload", async () => {
    mockApi({
      "GET /resumes/": { body: [] },
      "POST /resumes/upload": {
        status: 400,
        body: { detail: "Invalid PDF file" },
      },
    })
    const { user } = renderApp(<ResumeUpload />)

    pick(new File(["x"], "cv.pdf", { type: "application/pdf" }))
    await user.click(screen.getByRole("button", { name: "Add to Library" }))

    expect((await screen.findByRole("alert")).textContent).toBe(
      "Invalid PDF file"
    )
  })
})
