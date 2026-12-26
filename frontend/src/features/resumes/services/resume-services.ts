import { apiClient } from "@/lib/api/client"

import type { Resume, ResumeService } from "../types/resume"

export const resumeService: ResumeService = {
  list(signal) {
    // The trailing slash matches the backend route and avoids a redirect
    return apiClient<Resume[]>("/resumes/", { signal })
  },

  get(id, signal) {
    return apiClient<Resume>(`/resumes/${id}`, { signal })
  },

  upload(file) {
    const body = new FormData()
    body.append("file", file)

    return apiClient<Resume>("/resumes/upload", { method: "POST", body })
  },

  // No signal on extract, parse or remove, so that apiClient can share
  // one response between identical requests made at the same time
  extract(id) {
    return apiClient<Resume>(`/resumes/${id}/extract`, { method: "POST" })
  },

  parse(id) {
    return apiClient<Resume>(`/resumes/${id}/parse`, { method: "POST" })
  },

  remove(id) {
    return apiClient<void>(`/resumes/${id}`, { method: "DELETE" })
  },
}
