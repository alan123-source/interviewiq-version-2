import json


from app.services.ai_client import generate_structured
from app.schemas.resume_ai import ResumeAIData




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

    return generate_structured(
        operation="resume parsing",
        prompt=prompt,
        schema=ResumeAIData,
        temperature=0.2,
        failure_message="Unable to process resume using AI",
        invalid_message="AI returned an invalid resume structure",
    )
