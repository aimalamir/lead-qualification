from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.lead import Lead
from app.schemas.lead import LeadCreate, LeadResponse, LeadStartResponse, LeadSummary

router = APIRouter()


@router.post("/start", response_model=LeadStartResponse, status_code=status.HTTP_201_CREATED)
def start_lead(db: Session = Depends(get_db)) -> LeadStartResponse:
    """Create an empty lead session for the inline AI chat to populate.

    The original company columns may still carry a legacy NOT NULL constraint on
    pre-existing SQLite databases, so we seed them with empty strings.
    """
    lead = Lead(
        company_name="",
        website="",
        industry="",
        company_size="",
        primary_service="",
        marketing_challenge="",
        pipeline_status="NEW",
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return LeadStartResponse(id=lead.id, pipeline_status=lead.pipeline_status)


@router.post("", response_model=LeadResponse, status_code=status.HTTP_201_CREATED)
def create_lead(payload: LeadCreate, db: Session = Depends(get_db)) -> LeadResponse:
    lead = Lead(
        company_name=payload.company_name,
        website=str(payload.website),
        industry=payload.industry,
        company_size=payload.company_size,
        primary_service=payload.primary_service,
        marketing_challenge=payload.marketing_challenge,
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    return LeadResponse(id=lead.id)


@router.get("/{lead_id}", response_model=LeadSummary)
def get_lead(lead_id: str, db: Session = Depends(get_db)) -> LeadSummary:
    lead = db.scalar(select(Lead).where(Lead.id == lead_id))
    if lead is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")
    return LeadSummary.model_validate(lead)
