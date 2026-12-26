export function ScoreBar({
  label,
  score,
  detail,
}: {
  label: string
  score: number
  detail?: string
}) {
  const value = Math.round(score)

  return (
    <div>
      <div className="mb-2 flex justify-between gap-3 text-sm">
        <span>
          {label}
          {detail && (
            <span className="ml-2 text-xs text-muted-foreground">{detail}</span>
          )}
        </span>
        <span className="font-medium tabular-nums">{value}/100</span>
      </div>

      <div
        className="h-2 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}
