from sqlalchemy.orm import Session

from app.models.resume import Resume


def create_resume(
    db: Session,
    user_id: int,
    original_filename: str,
    file_path: str,
) -> Resume:
    resume = Resume(
        user_id=user_id,
        original_filename=original_filename,
        file_path=file_path,
        status="uploaded",
    )

    db.add(resume)
    db.commit()
    db.refresh(resume)

    return resume


def get_resume_by_id(
    db: Session,
    resume_id: int,
) -> Resume | None:
    return db.query(Resume).filter(
        Resume.id == resume_id
    ).first()


def get_resumes_by_user(
    db: Session,
    user_id: int,
) -> list[Resume]:
    return (
        db.query(Resume)
        .filter(Resume.user_id == user_id)
        .order_by(Resume.created_at.desc())
        .all()
    )


def delete_resume(
    db: Session,
    resume: Resume,
) -> None:
    db.delete(resume)
    db.commit()

def update_resume_extracted_text(
    db:Session,
    resume:Resume,
    extracted_text:str,

) -> Resume:
    resume.extracted_text=extracted_text
    resume.status="processed"

    db.commit()
    db.refresh(resume)

    return resume

def update_resume_ai_data(
    db:Session,
    resume:Resume,
    ai_data:dict,
) -> Resume:
    resume.ai_data=ai_data
    resume.status="parsed"

    db.commit()
    db.refresh(resume)

    return resume