from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.schemas.user import UserCreate, UserResponse,UserLogin,TokenResponse
from app.services.user_service import find_user_by_id, register_user,login_user
from app.core.auth import get_current_user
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

@router.post("/login", response_model=TokenResponse)
def login(
    login_data: UserLogin,
    db: Session = Depends(get_db),
):
    return login_user(db, login_data)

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

