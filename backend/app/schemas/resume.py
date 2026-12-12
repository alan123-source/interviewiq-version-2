from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ResumeResponse(BaseModel):
    id: int
    original_filename: str
    status: str
    created_at: datetime
    ai_data:dict | None=None

    model_config = ConfigDict(from_attributes=True)