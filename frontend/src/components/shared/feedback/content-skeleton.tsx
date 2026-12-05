import { Skeleton } from "@/components/ui/skeleton"

interface ContentSkeletonProps {
  rows?: number
}

export function ContentSkeleton({
  rows = 3,
}: ContentSkeletonProps) {
  return (
    <div
      className="space-y-4"
      aria-label="Loading content"
      aria-busy="true"
    >
      <Skeleton className="h-8 w-1/3" />

      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton key={index} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  )
}