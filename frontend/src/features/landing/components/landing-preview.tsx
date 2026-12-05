
import Link from "next/link"
import { ArrowRight, CircleHelp, FileText, Play } from "lucide-react"

export function LandingPreview() {
  return (
    <section className="border-t border-border/60">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Your preparation workspace
            </p>

            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              A clearer view of your interview journey
            </h2>

            <p className="mt-5 text-base leading-7 text-muted-foreground">
              Keep your resume, interview sessions, and performance insights
              organized in one workspace built around your preparation.
            </p>

            <Link
              href="/register"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Create your account
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-lg shadow-primary/5 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold">Your workspace</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Illustrative interface preview
                </p>
              </div>

              <span className="rounded-full bg-muted px-3 py-1 text-xs">
                Preview
              </span>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-4 rounded-xl border border-border p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Resume analysis</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Review extracted skills
                  </p>
                </div>

                <span className="text-xs text-muted-foreground">01</span>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-border p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Play className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Interview practice</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Answer personalized questions
                  </p>
                </div>

                <span className="text-xs text-muted-foreground">02</span>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-border p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CircleHelp className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Performance review</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Understand your improvement areas
                  </p>
                </div>

                <span className="text-xs text-muted-foreground">03</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
