from fastapi import APIRouter, Depends, HTTPException, Request, Response
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.schemas.user import (
    CsrfTokenResponse,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserResponse,
)
from app.services.user_service import (
    authenticate_user,
    find_user_by_id,
    login_user,
    register_user,
)
from app.core.auth import get_current_user
from app.core.config import settings
from app.core.csrf import create_csrf_token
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

@router.get("/{user_id}",response_model=UserResponse)
def get_user_profile(
    user_id: int,
    db: Session = Depends(get_db),
):
    user = find_user_by_id(db, user_id)

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "is_active": user.is_active,
    }

@router.post("/", response_model=UserResponse, status_code=201)
def create_user_account(
    user_data: UserCreate,
    db: Session = Depends(get_db),
):
    return register_user(db, user_data)

@router.post("/login", response_model=UserResponse)
def login(
    login_data: UserLogin,
    response: Response,
    db: Session = Depends(get_db),
):
    user, access_token = authenticate_user(db, login_data)

    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=access_token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
        secure=settings.AUTH_COOKIE_SECURE,
        httponly=True,
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )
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
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    login_data = UserLogin(
        email=form_data.username,
        password=form_data.password,
    )

    return login_user(db, login_data)
