from fastapi import APIRouter, Depends, File, UploadFile, status
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.core.rate_limit import limit_per_user
from app.core.auth import get_current_user
from app.models.user import User
from app.schemas.resume import ResumeResponse
from app.services.resume_service import upload_resume,get_user_resumes,delete_user_resume,extract_resume_text,process_resume_with_ai,get_user_resume

router = APIRouter(
    prefix="/resumes",
    tags=["Resumes"],
)


@router.post(
    "/upload",
    response_model=ResumeResponse,
    status_code=status.HTTP_201_CREATED,
)
async def upload_resume_endpoint(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    resume = await upload_resume(
        db=db,
        user_id=current_user.id,
        file=file,
    )

    return resume

@router.get(
    "/",
    response_model=list[ResumeResponse],
)
def list_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_resumes(
        db=db,
        user_id=current_user.id,
    )

@router.delete(
    "/{resume_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_resume_endpoint(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    delete_user_resume(
        db=db,
        user_id=current_user.id,
        resume_id=resume_id,
    )

@router.post(
    "/{resume_id}/extract",
    response_model=ResumeResponse,
)
def extract_resume_endpoint(
    resume_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return extract_resume_text(
        db=db,
        user_id=current_user.id,
        resume_id=resume_id,
    )

@router.post(
    "/{resume_id}/parse",
    dependencies=[limit_per_user("resume-parse", 20)],
    response_model=ResumeResponse,
)
def parse_resume_endpoint(
    resume_id: int,
    db: Session = Depends(get_db),
    Current_user: User = Depends(get_current_user),
):
    return process_resume_with_ai(
        db=db,
        user_id=Current_user.id,
        resume_id=resume_id,
    )

@router.get(
    "/{resume_id}",
    response_model=ResumeResponse,
)
def get_resume_endpoint(
    resume_id:int,
    db:Session=Depends(get_db),
    Current_user:User=Depends(get_current_user),
):
    return get_user_resume(
        db=db,
        user_id=Current_user.id,
        resume_id=resume_id,
    )