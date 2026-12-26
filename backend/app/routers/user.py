from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.schemas.user import (
    CsrfTokenResponse,
    PasswordChange,
    ProfileUpdate,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserResponse,
)
from app.services.user_service import (
    authenticate_user,
    change_password,
    update_profile,
    find_user_by_id,
    login_user,
    register_user,
)
from app.core.auth import get_current_user
from app.core.config import settings
from app.core.csrf import create_csrf_token
from app.core.rate_limit import client_ip, limiter
from pydantic import ValidationError
from app.models.user import User
from fastapi.security import OAuth2PasswordRequestForm

router = APIRouter(
    prefix="/users",
    tags=["Users"],
)

@router.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user),
):
    return current_user

@router.get("/csrf", response_model=CsrfTokenResponse)
def get_csrf_token(
    request: Request,
    response: Response,
):
    # Only the cookie is required, not a valid JWT, so that a client
    # holding an expired session can still log out.
    access_token = request.cookies.get(settings.AUTH_COOKIE_NAME)

    if access_token is None:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated",
        )

    response.headers["Cache-Control"] = "no-store"
    return {"csrf_token": create_csrf_token(access_token)}

def set_session_cookie(response: Response, access_token: str) -> None:
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=access_token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
        secure=settings.AUTH_COOKIE_SECURE,
        httponly=True,
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )


@router.patch("/me", response_model=UserResponse)
def update_my_profile(
    data: ProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return update_profile(db, current_user, data)


@router.post("/me/password", status_code=204)
def change_my_password(
    data: PasswordChange,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempts = f"password:{current_user.id}"
    limiter.hit(attempts, 5, LOGIN_WINDOW)
    access_token = change_password(db, current_user, data)
    limiter.reset(attempts)

    # Keep this browser signed in; every other session ends
    if settings.AUTH_COOKIE_NAME in request.cookies:
        set_session_cookie(response, access_token)


LOGIN_WINDOW = 15 * 60


def _count_login_attempt(request: Request, email: str) -> str:
    ip = client_ip(request)
    limiter.hit(f"login-ip:{ip}", 50, LOGIN_WINDOW)
    key = f"login:{ip}:{email.lower()}"
    limiter.hit(key, 10, LOGIN_WINDOW)
    return key


@router.get("/{user_id}",response_model=UserResponse)
def get_user_profile(
    user_id: int,
    current_user: User = Depends(get_current_user),
):
    # Users can read only their own record. Other IDs look like missing ones.
    if user_id != current_user.id:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return current_user


@router.post("/", response_model=UserResponse, status_code=201)
def create_user_account(
    user_data: UserCreate,
    request: Request,
    db: Session = Depends(get_db),
):
    limiter.hit(f"register:{client_ip(request)}", 10, 3600)
    return register_user(db, user_data)

@router.post("/login", response_model=UserResponse)
def login(
    login_data: UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    attempts = _count_login_attempt(request, login_data.email)
    user, access_token = authenticate_user(db, login_data)
    limiter.reset(attempts)

    set_session_cookie(response, access_token)
    response.headers["Cache-Control"] = "no-store"
    return user

@router.post("/logout", status_code=204)
def logout(response: Response):
    # No authentication dependency: an expired cookie must still be cleared
    response.delete_cookie(
        key=settings.AUTH_COOKIE_NAME,
        path="/",
        secure=settings.AUTH_COOKIE_SECURE,
        httponly=True,
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )

@router.post("/token", response_model=TokenResponse)
def get_token(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    attempts = _count_login_attempt(request, form_data.username)

    try:
        login_data = UserLogin(
            email=form_data.username,
            password=form_data.password,
        )
    except ValidationError:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    token = login_user(db, login_data)
    limiter.reset(attempts)

    return token
