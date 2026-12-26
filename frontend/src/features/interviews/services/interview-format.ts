export function parseInterviewId(value: string | null): number | null {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatMinutes(start: string | null, end: string | null) {
  if (!start || !end) return "—"

  const milliseconds = new Date(end).getTime() - new Date(start).getTime()
  return `${Math.max(1, Math.round(milliseconds / 60000))} min`
}
