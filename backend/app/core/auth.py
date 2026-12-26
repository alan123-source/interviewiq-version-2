from fastapi import Depends, HTTPException, Request
from fastapi.security import OAuth2PasswordBearer
from jwt import InvalidTokenError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import decode_access_token
from app.db.dependencies import get_db
from app.repositories.user_repository import get_user_by_id
from app.models.user import User

# auto_error=False lets requests without a Bearer header fall back to the cookie
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/users/token", auto_error=False)


def get_access_token(
    request: Request,
    bearer_token: str | None = Depends(oauth2_scheme),
) -> str:
    # An explicit Bearer header always wins, even if it is invalid
    if bearer_token is not None:
        return bearer_token

    cookie_token = request.cookies.get(settings.AUTH_COOKIE_NAME)

    if cookie_token is None:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return cookie_token


def get_current_user(
    token: str = Depends(get_access_token),
    db: Session = Depends(get_db),
) -> User:
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = decode_access_token(token)
        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)
        if user_id <=0:
            raise credentials_exception

    except (InvalidTokenError, ValueError, TypeError):
        raise credentials_exception

    user = get_user_by_id(db, user_id)

    if user is None:
        raise credentials_exception

    # Tokens issued before versions existed count as version 0
    if payload.get("ver", 0) != user.token_version:
        raise credentials_exception

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Inactive user",
        )

    return user