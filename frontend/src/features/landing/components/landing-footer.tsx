
import Link from "next/link"

export function LandingFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            IQ
          </span>

          <span className="text-sm font-semibold">InterviewIQ</span>
        </Link>

        <p className="text-sm text-muted-foreground">
          Prepare with purpose. Practice with confidence.
        </p>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} InterviewIQ. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
