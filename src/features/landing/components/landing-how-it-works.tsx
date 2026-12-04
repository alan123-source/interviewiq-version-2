
import {
  FileUp,
  Settings2,
  MessagesSquare,
  ChartLine,
} from "lucide-react"

const steps = [
  {
    number: "01",
    icon: FileUp,
    title: "Upload your resume",
    description:
      "Start with your PDF resume. Your skills and experience become the foundation for personalized preparation.",
  },
  {
    number: "02",
    icon: Settings2,
    title: "Configure your interview",
    description:
      "Choose the interview focus and difficulty that match your preparation goals.",
  },
  {
    number: "03",
    icon: MessagesSquare,
    title: "Practice and answer",
    description:
      "Work through generated questions and submit your answers in a structured interview session.",
  },
  {
    number: "04",
    icon: ChartLine,
    title: "Review your performance",
    description:
      "Explore your evaluation, understand improvement areas, and plan your next practice session.",
  },
]

export function LandingHowItWorks() {
  return (
    <section id="how-it-works" className="border-t border-border/60">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            How it works
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Your preparation, step by step
          </h2>

          <p className="mt-5 text-base leading-7 text-muted-foreground">
            A simple workflow designed to turn preparation into measurable
            progress.
          </p>
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => {
            const Icon = step.icon

            return (
              <article key={step.number} className="relative">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-primary">
                    {step.number}
                  </span>

                  <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-card">
                    <Icon className="size-5 text-muted-foreground" />
                  </div>
                </div>

                <h3 className="mt-6 text-lg font-semibold">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
