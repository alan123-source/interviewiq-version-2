"""The single place that calls Gemini: timeouts, retries, errors and logging."""
import logging
import time
from functools import lru_cache

from fastapi import HTTPException, status
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, ValidationError

from app.core.config import settings

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def get_client() -> genai.Client:
    return genai.Client(
        api_key=settings.GEMINI_API_KEY,
        http_options=types.HttpOptions(
            timeout=int(settings.AI_TIMEOUT_SECONDS * 1000),
            retry_options=types.HttpRetryOptions(
                attempts=settings.AI_MAX_ATTEMPTS
            ),
        ),
    )


def generate_structured(
    *,
    operation: str,
    prompt: str,
    schema: type[BaseModel],
    temperature: float,
    failure_message: str,
    invalid_message: str,
    check=None,
):
    """Returns a validated instance of schema, or raises an HTTPException.

    Prompts and responses hold candidate data, so they are never logged.
    """
    started = time.monotonic()

    try:
        response = get_client().models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt,
            config={
                "response_mime_type": "application/json",
                "response_schema": schema,
                "temperature": temperature,
            },
        )

        if not response.text:
            raise ValueError("Empty response from Gemini")

        result = schema.model_validate_json(response.text)

        if check is not None:
            check(result)

    except ValidationError as error:
        logger.warning(
            "AI %s returned an invalid structure (%d errors)",
            operation,
            error.error_count(),
        )
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, invalid_message)

    except Exception as error:
        code = error.code if isinstance(error, errors.APIError) else None
        logger.error(
            "AI %s failed after %.1fs: %s%s",
            operation,
            time.monotonic() - started,
            type(error).__name__,
            f" (status {code})" if code else "",
        )

        if "Timeout" in type(error).__name__ or code in (408, 504):
            status_code = status.HTTP_504_GATEWAY_TIMEOUT
        elif code in (429, 503):
            status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        else:
            status_code = status.HTTP_502_BAD_GATEWAY

        raise HTTPException(status_code, failure_message)

    logger.info("AI %s succeeded in %.1fs", operation, time.monotonic() - started)

    return result
