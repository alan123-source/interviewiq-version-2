
import { Check, ShieldCheck, Focus, TrendingUp } from "lucide-react"

const benefits = [
  {
    icon: Focus,
    title: "Prepare with focus",
    description:
      "Spend less time guessing what to study and more time practicing relevant interview topics.",
  },
  {
    icon: TrendingUp,
    title: "Understand your progress",
    description:
      "Use performance insights to recognize strengths and identify areas that need more work.",
  },
  {
    icon: ShieldCheck,
    title: "Build interview confidence",
    description:
      "Become more familiar with interview-style questions through consistent, structured practice.",
  },
]

export function LandingBenefits() {
  return (
    <section id="about" className="border-t border-border/60 bg-muted/20">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 md:py-24 lg:grid-cols-2 lg:items-center lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Why InterviewIQ
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Make every practice session count
          </h2>

          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
            Interview preparation becomes more useful when it is focused,
            consistent, and guided by feedback. InterviewIQ is designed to
            help you build that habit.
          </p>

          <ul className="mt-8 space-y-4">
            {[
              "Preparation connected to your skills",
              "A structured interview practice workflow",
              "Feedback to guide your next steps",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="size-3.5" />
                </span>
                <span className="text-sm text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {benefits.map((benefit) => {
            const Icon = benefit.icon

            return (
              <article
                key={benefit.title}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>

                <h3 className="mt-4 text-base font-semibold">
                  {benefit.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {benefit.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
