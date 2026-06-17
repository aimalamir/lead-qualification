import uuid
from datetime import datetime

from sqlalchemy import DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Lead(Base):
    __tablename__ = "leads"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    website: Mapped[str | None] = mapped_column(String(500), nullable=True)
    industry: Mapped[str | None] = mapped_column(String(255), nullable=True)
    company_size: Mapped[str | None] = mapped_column(String(100), nullable=True)
    primary_service: Mapped[str | None] = mapped_column(String(255), nullable=True)
    marketing_challenge: Mapped[str | None] = mapped_column(Text, nullable=True)
    first_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    last_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    work_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    budget: Mapped[str | None] = mapped_column(String(100), nullable=True)
    pipeline_status: Mapped[str] = mapped_column(String(20), nullable=False, default="NEW")
    converted_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    messages = relationship("Message", back_populates="lead", cascade="all, delete-orphan")
    qualification = relationship("Qualification", back_populates="lead", uselist=False, cascade="all, delete-orphan")
    score = relationship("Score", back_populates="lead", uselist=False, cascade="all, delete-orphan")
    report = relationship("Report", back_populates="lead", uselist=False, cascade="all, delete-orphan")
