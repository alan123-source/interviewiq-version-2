import hashlib
import hmac
from urllib.parse import urlsplit

from fastapi import Request
from fastapi.responses import JSONResponse
from fastapi.security.utils import get_authorization_scheme_param

from app.core.config import settings

CSRF_HEADER_NAME = "X-CSRF-Token"

SAFE_METHODS = {"GET", "HEAD", "OPTIONS", "TRACE"}

# Paths are compared without a trailing slash.
# Registration and browser login must send a trusted Origin header.
ORIGIN_REQUIRED_PATHS = {"/users", "/users/login"}

# Used before a session exists, so there is no token to check yet.
CSRF_EXEMPT_PATHS = ORIGIN_REQUIRED_PATHS | {"/users/token"}


def create_csrf_token(access_token: str) -> str:
    # A separate key, so CSRF tokens never share the JWT signing key
    csrf_key = hmac.new(
        settings.SECRET_KEY.encode(),
        b"interviewiq-csrf",
        hashlib.sha256,
    ).digest()

    return hmac.new(
        csrf_key,
        access_token.encode(),
        hashlib.sha256,
    ).hexdigest()


def verify_csrf_token(access_token: str, csrf_token: str) -> bool:
    return hmac.compare_digest(
        create_csrf_token(access_token).encode(),
        csrf_token.encode(),
    )


def _is_trusted_origin(request: Request, path: str) -> bool:
    trusted = settings.FRONTEND_ORIGINS + settings.API_TRUSTED_ORIGINS
    origin = request.headers.get("origin")

    if path in ORIGIN_REQUIRED_PATHS:
        # Missing, "null" and unknown origins are all rejected
        return origin in trusted

    if origin is None:
        referer = request.headers.get("referer")

        # Neither header: allowed, so that non-browser clients keep working
        if referer is None:
            return True

        parts = urlsplit(referer)
        origin = f"{parts.scheme}://{parts.netloc}"

    return origin in trusted


def _requires_csrf_token(request: Request, path: str) -> bool:
    if path in CSRF_EXEMPT_PATHS:
        return False

    # A Bearer request does not rely on the cookie: get_current_user
    # never falls back to it, even if the Bearer token is invalid.
    scheme, _ = get_authorization_scheme_param(
        request.headers.get("authorization")
    )
    if scheme.lower() == "bearer":
        return False

    return settings.AUTH_COOKIE_NAME in request.cookies


def _forbidden(detail: str) -> JSONResponse:
    return JSONResponse(status_code=403, content={"detail": detail})


async def csrf_middleware(request: Request, call_next):
    if request.method in SAFE_METHODS:
        return await call_next(request)

    path = request.url.path.rstrip("/")

    # Origin is checked first, whatever the authentication method
    if not _is_trusted_origin(request, path):
        return _forbidden("Untrusted request origin")

    if _requires_csrf_token(request, path):
        access_token = request.cookies[settings.AUTH_COOKIE_NAME]
        csrf_token = request.headers.get(CSRF_HEADER_NAME, "")

        if not verify_csrf_token(access_token, csrf_token):
            return _forbidden("CSRF validation failed")

    return await call_next(request)
