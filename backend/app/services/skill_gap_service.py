"""Skill gaps worked out from evaluated answers. No AI call is made."""
from collections import Counter

from sqlalchemy.orm import Session

from app.repositories import interview_repository

# A fixed benchmark, the same for every topic and role
TARGET_SCORE = 70
HIGH_PRIORITY_BELOW = 50
MAX_CONCEPTS = 5


def get_skill_gaps(db: Session, user_id: int) -> dict:
    topics: dict[str, dict] = {}

    # Only evaluated answers from completed interviews
    for answer in interview_repository.get_evaluated_answers_by_user(db, user_id):
        name = (answer.question.topic or "").strip() or "General"
        entry = topics.setdefault(
            name.casefold(), {"name": name, "scores": [], "concepts": Counter()}
        )
        entry["scores"].append(float(answer.overall_score))
        concepts = (answer.evaluation or {}).get("missing_concepts") or []
        entry["concepts"].update(item.strip() for item in concepts if item.strip())

    skills = []

    for entry in topics.values():
        average = round(sum(entry["scores"]) / len(entry["scores"]), 2)

        if average < HIGH_PRIORITY_BELOW:
            priority = "High"
        elif average < TARGET_SCORE:
            priority = "Medium"
        else:
            priority = "Strong"

        skills.append({
            "topic": entry["name"],
            "average_score": average,
            "evaluated_answers": len(entry["scores"]),
            "gap": round(max(0, TARGET_SCORE - average), 2),
            "priority": priority,
            "missing_concepts": [
                concept for concept, _ in entry["concepts"].most_common(MAX_CONCEPTS)
            ],
        })

    skills.sort(key=lambda item: item["average_score"])

    return {"target_score": TARGET_SCORE, "skills": skills}
