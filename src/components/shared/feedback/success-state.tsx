import { CheckCircle2 } from "lucide-react"

interface SuccessStateProps {
  title: string
  message: string
}

export function SuccessState({
  title,
  message,
}: SuccessStateProps) {
  return (
    <div
      className="flex min-h-56 flex-col items-center justify-center gap-3 text-center"
      role="status"
    >
      <CheckCircle2 className="size-9 text-green-600" />

      <h3 className="font-semibold">{title}</h3>

      <p className="max-w-sm text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  )
}