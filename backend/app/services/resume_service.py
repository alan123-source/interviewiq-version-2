from pathlib import Path

from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.repositories import resume_repository
from pypdf import PdfReader
from app.services.resume_ai_service import parse_resume_with_ai


UPLOAD_DIR = Path("storage/resumes")
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


async def upload_resume(
    db: Session,
    user_id: int,
    file: UploadFile,
):
    # Validate file extension
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed",
        )

    # Validate content type
    if file.content_type != "application/pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type",
        )

    # Read file contents
    contents = await file.read()

    # Validate file size
    if not contents:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty",
        )

    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="File size must not exceed 5 MB",
        )

    # Validate PDF signature
    if not contents.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid PDF file",
        )

    # Create upload directory
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    # Generate a unique filename
    import uuid

    filename = f"{uuid.uuid4().hex}.pdf"
    file_path = UPLOAD_DIR / filename

    # Save file
    file_path.write_bytes(contents)

    # Save metadata in database
    resume = resume_repository.create_resume(
        db=db,
        user_id=user_id,
        original_filename=file.filename,
        file_path=str(file_path),
    )

    return resume

def get_user_resumes(
    db: Session,
    user_id: int,
):
    return resume_repository.get_resumes_by_user(
        db=db,
        user_id=user_id,
    )

    ##get particular resume #

def get_user_resume(
    db: Session,
    user_id: int,
    resume_id: int,
):
    resume = resume_repository.get_resume_by_id(
        db=db,
        resume_id=resume_id,
    )

    if resume is None or resume.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    return resume

def delete_user_resume(
    db: Session,
    user_id: int,
    resume_id: int,
):
    resume = resume_repository.get_resume_by_id(
        db=db,
        resume_id=resume_id,
    )

    if resume is None or resume.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    file_path = Path(resume.file_path)

    if file_path.exists():
        file_path.unlink()

    resume_repository.delete_resume(
        db=db,
        resume=resume,
    )

def extract_resume_text(
    db: Session,
    user_id: int,
    resume_id: int,
):
    resume = resume_repository.get_resume_by_id(
        db=db,
        resume_id=resume_id,
    )

    # Verify resume exists and belongs to the user
    if resume is None or resume.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    file_path = Path(resume.file_path)

    if not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file not found",
        )

    try:
        reader = PdfReader(str(file_path))

        extracted_text = "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        ).strip()

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unable to read PDF file",
        )

    if not extracted_text:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No readable text found in this PDF",
        )

    return resume_repository.update_resume_extracted_text(
        db=db,
        resume=resume,
        extracted_text=extracted_text,
    )

def process_resume_with_ai(
    db:Session,
    user_id:int,
    resume_id:int,
):
    resume=resume_repository.get_resume_by_id(
        db=db,
        resume_id=resume_id,

    )

    if resume is None or resume.user_id!=user_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found",
        )

    if not resume.extracted_text:
        raise HTTPException(
            status_code=status.HTTTP_400_BAD_REQUEST,
            detail="Extract resume text before AI processing",

        )
    ai_data=parse_resume_with_ai(
        resume_text=resume.extracted_text
    )

    return resume_repository.update_resume_ai_data(
        db=db,
        resume=resume,
        ai_data=ai_data.model_dump(),
    )