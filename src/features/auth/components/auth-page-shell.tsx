
import Link from "next/link"
import type { ReactNode } from "react"

interface AuthPageShellProps {
  title: string
  description: string
  children: ReactNode
  footerText: string
  footerLinkText: string
  footerLinkHref: string
}

export function AuthPageShell({
  title,
  description,
  children,
  footerText,
  footerLinkText,
  footerLinkHref,
}: AuthPageShellProps) {
  return (
    <main className="flex min-h-screen flex-col bg-muted/20">
      <header className="border-b border-border/60 bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
              IQ
            </span>

            <span className="text-lg font-semibold tracking-tight">
              InterviewIQ
            </span>
          </Link>
        </div>
      </header>

      <section className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="text-center">
              <h1 className="text-2xl font-semibold tracking-tight">
                {title}
              </h1>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>

            <div className="mt-8">{children}</div>

            <div className="mt-6 border-t border-border pt-6 text-center">
              <p className="text-sm text-muted-foreground">
                {footerText}{" "}
                <Link
                  href={footerLinkHref}
                  className="font-medium text-primary hover:underline"
                >
                  {footerLinkText}
                </Link>
              </p>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Prepare with purpose. Practice with confidence.
          </p>
        </div>
      </section>
    </main>
  )
}
