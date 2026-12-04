
import {
  BrainCircuit,
  FileText,
  MessageSquareText,
  ChartNoAxesCombined,
  Target,
  Lightbulb,
} from "lucide-react"

const features = [
  {
    icon: FileText,
    title: "Resume-based preparation",
    description:
      "Upload your resume and identify the technical skills, tools, and concepts that shape your interview preparation.",
  },
  {
    icon: BrainCircuit,
    title: "Personalized questions",
    description:
      "Practice interview questions aligned with your resume, skills, and selected interview focus.",
  },
  {
    icon: MessageSquareText,
    title: "Answer evaluation",
    description:
      "Review structured feedback on your answers, including strengths and areas that need improvement.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Progress analytics",
    description:
      "Track your practice performance and understand how your interview readiness develops over time.",
  },
  {
    icon: Target,
    title: "Skill gap analysis",
    description:
      "Identify topics that need more attention and focus your preparation where it matters most.",
  },
  {
    icon: Lightbulb,
    title: "Actionable recommendations",
    description:
      "Get guidance on what to practice next based on your performance and identified skill gaps.",
  },
]

export function LandingFeatures() {
  return (
    <section
      id="features"
      className="border-t border-border/60 bg-muted/20"
    >
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Features
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything you need to prepare with purpose
          </h2>

          <p className="mt-5 text-base leading-7 text-muted-foreground">
            InterviewIQ brings your preparation, practice, and performance
            insights together in one focused experience.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <article
                key={feature.title}
                className="rounded-2xl border border-border/70 bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </div>

                <h3 className="mt-5 text-lg font-semibold tracking-tight">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
