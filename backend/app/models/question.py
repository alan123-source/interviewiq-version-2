
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.db.session import Base


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True,
    )

    interview_id: Mapped[int] = mapped_column(
        ForeignKey("interviews.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    question: Mapped[str] = mapped_column(
        Text,
        nullable=False,
    )

    topic: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True,
    )

    difficulty: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    order_index: Mapped[int] = mapped_column(
        "order",
        Integer,
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # Relationship

    interview: Mapped["Interview"] = relationship(
        back_populates="questions",
    )

    answer: Mapped["Answer | None"] = relationship(
    back_populates="question",
    cascade="all, delete-orphan",
    uselist=False,
    )
