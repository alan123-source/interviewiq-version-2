import json

from fastapi import HTTPException, status
from google import genai
from pydantic import ValidationError

from app.core.config import settings
from app.schemas.resume_ai import ResumeAIData


client = genai.Client(api_key=settings.GEMINI_API_KEY)


def parse_resume_with_ai(resume_text: str) -> ResumeAIData:
    prompt = f"""
    You are an expert resume parser.

    Analyze the following resume and extract information.

    Return ONLY valid JSON matching this structure:

    {{
        "summary": "Short professional summary",
        "technical_skills": [],
        "tools": [],
        "concepts": [],
        "education": [],
        "experience": [],
        "projects": []
    }}

    Rules:
    - Extract only information present in the resume.
    - Do not invent skills, qualifications, or experience.
    - Keep each list item concise.
    - If information is unavailable, return an empty list.
    - Return valid JSON without markdown code blocks.

    Resume:
    {resume_text}
    """

    try:
        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": ResumeAIData,
                "temperature": 0.2,
            },
        )

        if not response.text:
            raise ValueError("Empty response from Gemini")

        return ResumeAIData.model_validate_json(response.text)

    except ValidationError:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="AI returned an invalid resume structure",
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Unable to process resume using AI",
        )