from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.lead import Lead
from app.schemas.results import ResultResponse
from app.services.workflow_service import ensure_analysis_for_lead

router = APIRouter()


@router.get("/{lead_id}", response_model=ResultResponse)
def get_results(lead_id: str, db: Session = Depends(get_db)) -> ResultResponse:
    lead = db.scalar(select(Lead).where(Lead.id == lead_id))
    if lead is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    _, score, report = ensure_analysis_for_lead(db=db, lead_id=lead_id, company_name=lead.company_name)
    return ResultResponse(
        score=score.total_score,
        status=score.status,
        summary=report.summary,
        pain_points=report.pain_points,
        opportunities=report.opportunities,
        recommendations=report.recommendations,
    )
