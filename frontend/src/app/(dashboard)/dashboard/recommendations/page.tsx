import Link from "next/link";
import {
  mockRecommendations,
  type Recommendation,
} from "@/features/recommendations/services/recommendations-mock-data";

function PriorityBadge({
  priority,
}: {
  priority: Recommendation["priority"];
}) {
  const styles = {
    High: "bg-red-50 text-red-700",
    Medium: "bg-amber-50 text-amber-700",
    Low: "bg-emerald-50 text-emerald-700",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${styles[priority]}`}
    >
      {priority} priority
    </span>
  );
}

export default function RecommendationsPage() {
  const highPriorityCount = mockRecommendations.filter(
    (item) => item.priority === "High",
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-primary">
          Personalized Learning
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Recommendations
        </h1>

        <p className="mt-2 max-w-2xl text-muted-foreground">
          Focus on the activities that can help you improve your interview
          readiness and technical skills.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total recommendations"
          value={mockRecommendations.length.toString()}
        />

        <SummaryCard
          label="High priority"
          value={highPriorityCount.toString()}
        />

        <SummaryCard
          label="Estimated activities"
          value="5"
        />
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold">Recommended for you</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Sample recommendations based on mock preparation data.
          </p>
        </div>

        <div className="space-y-4">
          {mockRecommendations.map((recommendation) => (
            <article
              key={recommendation.id}
              className="rounded-xl border bg-card p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">
                      {recommendation.category}
                    </span>

                    <PriorityBadge
                      priority={recommendation.priority}
                    />
                  </div>

                  <h3 className="text-lg font-semibold">
                    {recommendation.title}
                  </h3>

                  <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                    {recommendation.description}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Estimated time: {recommendation.estimatedDuration}
                  </p>
                </div>

                <Link
                  href={recommendation.actionHref}
                  className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                >
                  {recommendation.actionLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="rounded-xl border border-dashed p-5">
        <h2 className="font-semibold">How recommendations work</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          These recommendations currently use sample data. In a later
          integration phase, the backend will provide recommendations using
          interview performance, resume skills, and skill-gap analysis.
        </p>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}