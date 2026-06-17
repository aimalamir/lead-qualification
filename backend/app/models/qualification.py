import uuid
from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Qualification(Base):
    __tablename__ = "qualifications"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    lead_id: Mapped[str] = mapped_column(String(36), ForeignKey("leads.id", ondelete="CASCADE"), nullable=False, unique=True)
    seo_maturity: Mapped[str] = mapped_column(String(50), nullable=False)
    content_maturity: Mapped[str] = mapped_column(String(50), nullable=False)
    authority_level: Mapped[str] = mapped_column(String(50), nullable=False)
    entity_clarity: Mapped[str] = mapped_column(String(50), nullable=False, default="medium")
    ai_readiness: Mapped[str] = mapped_column(String(50), nullable=False, default="medium")
    marketing_budget: Mapped[str] = mapped_column(String(100), nullable=False)
    content_frequency: Mapped[str] = mapped_column(String(100), nullable=False, default="unknown")
    lead_sources: Mapped[str] = mapped_column(String(255), nullable=False, default="unknown")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    lead = relationship("Lead", back_populates="qualification")
