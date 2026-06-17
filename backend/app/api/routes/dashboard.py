from collections import Counter, defaultdict
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_employee
from app.models.lead import Lead
from app.models.message import Message
from app.models.qualification import Qualification
from app.models.report import Report
from app.models.score import Score
from app.schemas.chat import ChatHistoryItem
from app.schemas.dashboard import (
    DashboardAnalytics,
    DashboardLeadDetail,
    DashboardLeadItem,
    LeadStatusUpdate,
    NamedCount,
    QualificationView,
    ReportView,
    ScoreView,
    TimePoint,
)
from app.schemas.lead import LeadSummary
from app.services.workflow_service import ensure_analysis_for_lead, recommended_services_from_qualification

router = APIRouter()


def _lead_display_name(lead: Lead) -> str:
    contact = " ".join(part for part in [lead.first_name, lead.last_name] if part).strip()
    return lead.company_name or contact or lead.work_email or "Unnamed lead"


@router.get("/leads", response_model=list[DashboardLeadItem])
def list_dashboard_leads(
    db: Session = Depends(get_db),
    _: str = Depends(get_current_employee),
    status_filter: str | None = Query(default=None, alias="status"),
    pipeline: str | None = Query(default=None),
    search: str | None = Query(default=None),
) -> list[DashboardLeadItem]:
    leads = db.scalars(select(Lead).order_by(Lead.created_at.desc())).all()
    items: list[DashboardLeadItem] = []
    normalized_search = (search or "").strip().lower()
    for lead in leads:
        score = db.scalar(select(Score).where(Score.lead_id == lead.id))
        lead_status = score.status if score else "PENDING"
        if status_filter and status_filter.upper() not in {"ALL", ""} and lead_status.upper() != status_filter.upper():
            continue
        if pipeline and pipeline.upper() not in {"ALL", ""} and (lead.pipeline_status or "NEW").upper() != pipeline.upper():
            continue
        contact_name = " ".join(part for part in [lead.first_name, lead.last_name] if part).strip() or None
        company = _lead_display_name(lead)
        if normalized_search:
            haystack = " ".join(
                value.lower()
                for value in [company, contact_name or "", lead.work_email or "", lead.industry or "", lead.id]
                if value
            )
            if normalized_search not in haystack:
                continue
        items.append(
            DashboardLeadItem(
                lead_id=lead.id,
                company=company,
                contact_name=contact_name,
                work_email=lead.work_email,
                industry=lead.industry,
                budget=lead.budget,
                score=score.total_score if score else None,
                status=lead_status,
                pipeline_status=lead.pipeline_status or "NEW",
                converted_at=lead.converted_at,
                created_at=lead.created_at,
            )
        )
    return items


@router.patch("/leads/{lead_id}", response_model=DashboardLeadItem)
def update_lead_status(
    lead_id: str,
    payload: LeadStatusUpdate,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_employee),
) -> DashboardLeadItem:
    lead = db.scalar(select(Lead).where(Lead.id == lead_id))
    if lead is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    lead.pipeline_status = payload.pipeline_status
    if payload.pipeline_status == "CONVERTED":
        if lead.converted_at is None:
            lead.converted_at = datetime.now(timezone.utc)
    else:
        lead.converted_at = None
    db.add(lead)
    db.commit()
    db.refresh(lead)

    score = db.scalar(select(Score).where(Score.lead_id == lead.id))
    contact_name = " ".join(part for part in [lead.first_name, lead.last_name] if part).strip() or None
    return DashboardLeadItem(
        lead_id=lead.id,
        company=_lead_display_name(lead),
        contact_name=contact_name,
        work_email=lead.work_email,
        industry=lead.industry,
        budget=lead.budget,
        score=score.total_score if score else None,
        status=score.status if score else "PENDING",
        pipeline_status=lead.pipeline_status or "NEW",
        converted_at=lead.converted_at,
        created_at=lead.created_at,
    )


@router.get("/analytics", response_model=DashboardAnalytics)
def get_dashboard_analytics(
    db: Session = Depends(get_db),
    _: str = Depends(get_current_employee),
) -> DashboardAnalytics:
    leads = db.scalars(select(Lead).order_by(Lead.created_at.asc())).all()
    scores = {score.lead_id: score for score in db.scalars(select(Score)).all()}

    status_counter: Counter[str] = Counter()
    pipeline_counter: Counter[str] = Counter()
    score_buckets = {"0-49": 0, "50-69": 0, "70-84": 0, "85-100": 0}
    over_time_total: dict[str, int] = defaultdict(int)
    over_time_converted: dict[str, int] = defaultdict(int)
    total_score = 0
    scored_count = 0
    converted = 0

    for lead in leads:
        pipeline_status = lead.pipeline_status or "NEW"
        pipeline_counter[pipeline_status] += 1
        if pipeline_status == "CONVERTED":
            converted += 1

        score = scores.get(lead.id)
        status_counter[score.status if score else "PENDING"] += 1
        if score is not None:
            scored_count += 1
            total_score += score.total_score
            value = score.total_score
            if value < 50:
                score_buckets["0-49"] += 1
            elif value < 70:
                score_buckets["50-69"] += 1
            elif value < 85:
                score_buckets["70-84"] += 1
            else:
                score_buckets["85-100"] += 1

        day = lead.created_at.strftime("%Y-%m-%d")
        over_time_total[day] += 1
        if pipeline_status == "CONVERTED":
            over_time_converted[day] += 1

    total_leads = len(leads)
    average_score = round(total_score / scored_count) if scored_count else 0
    conversion_rate = round((converted / total_leads) * 100, 1) if total_leads else 0.0

    status_order = ["HOT", "WARM", "COLD", "PENDING"]
    pipeline_order = ["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"]

    return DashboardAnalytics(
        total_leads=total_leads,
        converted=converted,
        potential=total_leads - converted,
        average_score=average_score,
        conversion_rate=conversion_rate,
        status_breakdown=[NamedCount(name=key, value=status_counter.get(key, 0)) for key in status_order],
        pipeline_breakdown=[NamedCount(name=key, value=pipeline_counter.get(key, 0)) for key in pipeline_order],
        score_distribution=[NamedCount(name=key, value=value) for key, value in score_buckets.items()],
        leads_over_time=[
            TimePoint(date=day, leads=over_time_total[day], converted=over_time_converted.get(day, 0))
            for day in sorted(over_time_total.keys())
        ],
    )


@router.get("/leads/{lead_id}", response_model=DashboardLeadDetail)
def get_dashboard_lead_detail(
    lead_id: str,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_employee),
) -> DashboardLeadDetail:
    lead = db.scalar(select(Lead).where(Lead.id == lead_id))
    if lead is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    # Ensure derived entities exist for dashboard view.
    ensure_analysis_for_lead(db=db, lead_id=lead_id, company_name=lead.company_name)

    messages = db.scalars(select(Message).where(Message.lead_id == lead_id).order_by(Message.created_at.asc())).all()
    qualification = db.scalar(select(Qualification).where(Qualification.lead_id == lead_id))
    score = db.scalar(select(Score).where(Score.lead_id == lead_id))
    report = db.scalar(select(Report).where(Report.lead_id == lead_id))

    return DashboardLeadDetail(
        lead=LeadSummary.model_validate(lead),
        conversation=[ChatHistoryItem.model_validate(msg) for msg in messages],
        qualification=(
            QualificationView(
                seo_maturity=qualification.seo_maturity,
                content_maturity=qualification.content_maturity,
                authority_level=qualification.authority_level,
                entity_clarity=qualification.entity_clarity,
                ai_readiness=qualification.ai_readiness,
                marketing_budget=qualification.marketing_budget,
                content_frequency=qualification.content_frequency,
                lead_sources=qualification.lead_sources,
            )
            if qualification
            else None
        ),
        score=(
            ScoreView(
                authority_score=score.authority_score,
                content_score=score.content_score,
                visibility_score=score.visibility_score,
                readiness_score=score.readiness_score,
                total_score=score.total_score,
                status=score.status,
            )
            if score
            else None
        ),
        report=(
            ReportView(
                summary=report.summary,
                pain_points=report.pain_points,
                opportunities=report.opportunities,
                recommendations=report.recommendations,
            )
            if report
            else None
        ),
        recommended_services=recommended_services_from_qualification(qualification),
    )
