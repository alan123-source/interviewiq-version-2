from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "InterviewIQ API"
    APP_ENV: str = "development"
    DEBUG: bool = False
    DATABASE_URL:str
    SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    GEMINI_API_KEY:str
    GEMINI_MODEL:str="gemini-3.5-flash-lite"

    # Browser origins allowed to call the API with cookies (CORS)
    FRONTEND_ORIGINS: list[str] = ["http://localhost:3000"]
    # The API's own origins, so that Swagger UI can send requests
    API_TRUSTED_ORIGINS: list[str] = [
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]

    AI_TIMEOUT_SECONDS: float = 60
    AI_MAX_ATTEMPTS: int = 2
    LOG_LEVEL: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"

    RATE_LIMIT_ENABLED: bool = True
    # An evaluation still running after this long can be started again
    EVALUATION_STALE_SECONDS: int = 300

    AUTH_COOKIE_NAME: str = "access_token"
    AUTH_COOKIE_SECURE: bool = False
    AUTH_COOKIE_SAMESITE: Literal["lax", "strict", "none"] = "lax"

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

    @field_validator("FRONTEND_ORIGINS", "API_TRUSTED_ORIGINS")
    @classmethod
    def reject_wildcard_origins(cls, origins: list[str]) -> list[str]:
        if any("*" in origin for origin in origins):
            raise ValueError("Wildcard origins are not allowed")
        return [origin.rstrip("/") for origin in origins]

    @model_validator(mode="after")
    def require_stale_after_ai_timeout(self):
        # Otherwise a slow evaluation could be restarted while still running
        longest_call = self.AI_TIMEOUT_SECONDS * self.AI_MAX_ATTEMPTS
        if self.EVALUATION_STALE_SECONDS <= longest_call:
            raise ValueError(
                "EVALUATION_STALE_SECONDS must exceed "
                "AI_TIMEOUT_SECONDS x AI_MAX_ATTEMPTS"
            )
        return self

    @model_validator(mode="after")
    def require_secure_cookie(self):
        must_be_secure = (
            self.APP_ENV.lower() == "production"
            or self.AUTH_COOKIE_SAMESITE == "none"
        )
        if must_be_secure and not self.AUTH_COOKIE_SECURE:
            raise ValueError("AUTH_COOKIE_SECURE must be true")
        return self


settings = Settings()
