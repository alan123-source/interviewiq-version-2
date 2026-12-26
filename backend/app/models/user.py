from sqlalchemy import Boolean, DateTime, String
from sqlalchemy.orm import Mapped, mapped_column,relationship
from sqlalchemy.sql import func

from app.db.session import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    name: Mapped[str] = mapped_column(String(100), nullable=False)

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )

    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    # Raised on password change, which ends every older session
    token_version: Mapped[int] = mapped_column(
        default=0,
        server_default="0",
        nullable=False,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
    )

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    interviews:Mapped[list["Interview"]]=relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )

    resumes:Mapped[list["Resume"]]=relationship(
        back_populates="user",
        cascade="all, delete-orphan",
    )