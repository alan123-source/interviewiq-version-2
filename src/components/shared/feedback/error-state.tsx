import { AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
}

export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load this content. Please try again.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      className="flex min-h-56 flex-col items-center justify-center gap-3 text-center"
      role="alert"
    >
      <AlertCircle className="size-8 text-destructive" />

      <h3 className="font-semibold">{title}</h3>

      <p className="max-w-sm text-sm text-muted-foreground">
        {message}
      </p>

      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}