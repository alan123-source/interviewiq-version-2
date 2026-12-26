"""Application logging and request tracking."""
import logging
import time
import uuid
from contextvars import ContextVar

from fastapi import Request
from fastapi.responses import JSONResponse

from app.core.config import settings

request_id_var: ContextVar[str] = ContextVar("request_id", default="-")
logger = logging.getLogger("app.requests")


class _RequestIdFilter(logging.Filter):
    def filter(self, record):
        record.request_id = request_id_var.get()
        return True


def configure_logging() -> None:
    app_logger = logging.getLogger("app")
    app_logger.setLevel(settings.LOG_LEVEL)

    if app_logger.handlers:
        return

    handler = logging.StreamHandler()
    handler.addFilter(_RequestIdFilter())
    handler.setFormatter(logging.Formatter(
        "%(asctime)s %(levelname)s %(name)s [%(request_id)s] %(message)s"
    ))
    app_logger.addHandler(handler)


async def log_requests(request: Request, call_next):
    """Logs each request and turns unexpected errors into a safe 500.

    Query strings, headers and bodies are left out: they can hold secrets.
    """
    request_id = uuid.uuid4().hex
    token = request_id_var.set(request_id)
    started = time.monotonic()

    try:
        try:
            response = await call_next(request)
        except Exception:
            logger.exception("Unhandled error")
            response = JSONResponse(
                status_code=500,
                content={"detail": "Something went wrong. Please try again."},
            )

        response.headers["X-Request-ID"] = request_id
        logger.info(
            "%s %s %s %.0fms",
            request.method,
            request.url.path,
            response.status_code,
            (time.monotonic() - started) * 1000,
        )

        return response
    finally:
        request_id_var.reset(token)
