
const faqs = [
  {
    question: "What is InterviewIQ?",
    answer:
      "InterviewIQ is an interview preparation platform designed to help users practice questions, review their answers, and understand areas for improvement.",
  },
  {
    question: "How does resume-based preparation work?",
    answer:
      "You upload your resume in PDF format. The platform extracts relevant skills and experience to help personalize your interview preparation.",
  },
  {
    question: "Can I track my interview performance?",
    answer:
      "Yes. InterviewIQ is designed to provide interview results and performance insights so you can review your progress across practice sessions.",
  },
  {
    question: "Is InterviewIQ suitable for beginners?",
    answer:
      "Yes. You can use structured practice and feedback to build familiarity with interview questions and improve your preparation gradually.",
  },
]

export function LandingFaq() {
  return (
    <section id="faq" className="border-t border-border/60 bg-muted/20">
      <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 md:py-24">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            FAQ
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Frequently asked questions
          </h2>
        </div>

        <div className="mt-10 divide-y divide-border">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
                {faq.question}

                <span className="text-xl text-muted-foreground transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
