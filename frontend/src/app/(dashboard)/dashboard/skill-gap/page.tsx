import { SkillGapView } from "@/features/skill-gap/components/skill-gap-view"

export default function SkillGapPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Skill Gap Analysis
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          See which topics to strengthen next.
        </p>
      </div>

      <SkillGapView />
    </div>
  )
}
