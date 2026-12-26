from sqlalchemy.orm import Session

from app.repositories.user_repository import (
    get_user_by_email,
    get_user_by_id,
)
from app.models.user import User

from fastapi import HTTPException, status

from app.core.security import hash_password
from app.repositories.user_repository import create_user
from app.schemas.user import UserCreate
from app.core.security import verify_password,create_access_token
from app.schemas.user import UserLogin


def find_user_by_email(db: Session, email: str) -> User | None:
    return get_user_by_email(db, email)


def find_user_by_id(db: Session, user_id: int) -> User | None:
    return get_user_by_id(db, user_id)

def register_user(db: Session, user_data: UserCreate) -> User:
    existing_user=get_user_by_email(db,user_data.email)

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        )

    new_user=User(
        name=user_data.name,
        email=user_data.email,
        password_hash=hash_password(user_data.password)
    )

    return create_user(db, new_user)

def authenticate_user(db: Session, login_data: UserLogin) -> tuple[User, str]:
    user = get_user_by_email(db, login_data.email)

    if user is None or not verify_password(
        login_data.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="Account is inactive",
        )

    access_token=create_access_token(subject=str(user.id))
    return user, access_token

def login_user(db: Session, login_data: UserLogin) -> dict:
    _, access_token = authenticate_user(db, login_data)
    return {
        "access_token":access_token,
        "token_type":"bearer",
    }