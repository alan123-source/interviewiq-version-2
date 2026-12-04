
import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  Sparkles,
} from "lucide-react"

export function LandingHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 size-[500px] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 md:py-28 lg:grid-cols-2 lg:px-8">
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-sm text-muted-foreground">
            <Sparkles className="size-4 text-primary" />
            <span>Smarter interview preparation</span>
          </div>

          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Practice smarter.
            <span className="mt-2 block text-primary">
              Interview with confidence.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Turn your resume and target role into focused interview practice.
            Build your skills, understand your strengths, and prepare for
            your next opportunity.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Start practicing
              <ArrowRight className="size-4" />
            </Link>

            <Link
              href="#features"
              className="inline-flex items-center justify-center rounded-xl border border-border bg-background px-6 py-3 text-sm font-semibold transition-colors hover:bg-muted"
            >
              Explore features
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 text-primary" />
              Resume-based practice
            </span>

            <span className="inline-flex items-center gap-2">
              <CheckCircle2 className="size-4 text-primary" />
              Structured feedback
            </span>
          </div>
        </div>

        <div className="mx-auto w-full max-w-xl">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-xl shadow-primary/5 sm:p-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="text-sm font-semibold">Interview overview</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Sample dashboard preview
                </p>
              </div>

              <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium">
                Preview
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">
                  Practice sessions
                </p>
                <p className="mt-2 text-2xl font-semibold">12</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Sample value
                </p>
              </div>

              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">
                  Average score
                </p>
                <p className="mt-2 text-2xl font-semibold">78%</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Sample value
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-border p-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="size-5" />
                </div>

                <div>
                  <p className="text-sm font-medium">Resume analysis</p>
                  <p className="text-xs text-muted-foreground">
                    Skills identified from your profile
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {["Python", "React", "Node.js", "SQL"].map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-primary/5 p-4">
              <p className="text-xs font-medium text-primary">
                Your next step
              </p>
              <p className="mt-1 text-sm font-medium">
                Practice questions based on your skills
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
