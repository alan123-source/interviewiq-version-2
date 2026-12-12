from sqlalchemy import DateTime, ForeignKey, String, Text,JSON
from sqlalchemy.orm import Mapped, mapped_column,relationship
from sqlalchemy.sql import func

from app.db.session import Base


class Resume(Base):
    __tablename__ = "resumes"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    original_filename: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    file_path: Mapped[str] = mapped_column(
        String(500),
        nullable=False,
    )

    extracted_text: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[str] = mapped_column(
        String(50),
        default="uploaded",
        nullable=False,
    )

    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    ai_data:Mapped[dict | None] =mapped_column(
        JSON,
        nullable=True,
    )

    user:Mapped[list["User"]]=relationship(
        back_populates="resumes",
    )

    interviews:Mapped[list["Interview"]]=relationship(
        back_populates="resume",
    )