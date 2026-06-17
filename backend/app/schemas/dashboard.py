from datetime import datetime
from typing import Literal

from pydantic import BaseModel

from app.schemas.chat import ChatHistoryItem
from app.schemas.lead import LeadSummary

PipelineStatus = Literal["NEW", "CONTACTED", "QUALIFIED", "CONVERTED", "LOST"]


class DashboardLeadItem(BaseModel):
    lead_id: str
    company: str
    contact_name: str | None = None
    work_email: str | None = None
    industry: str | None = None
    budget: str | None = None
    score: int | None
    status: str
    pipeline_status: str
    converted_at: datetime | None = None
    created_at: datetime


class LeadStatusUpdate(BaseModel):
    pipeline_status: PipelineStatus


class NamedCount(BaseModel):
    name: str
    value: int


class TimePoint(BaseModel):
    date: str
    leads: int
    converted: int


class DashboardAnalytics(BaseModel):
    total_leads: int
    converted: int
    potential: int
    average_score: int
    conversion_rate: float
    status_breakdown: list[NamedCount]
    pipeline_breakdown: list[NamedCount]
    score_distribution: list[NamedCount]
    leads_over_time: list[TimePoint]


class QualificationView(BaseModel):
    seo_maturity: str
    content_maturity: str
    authority_level: str
    entity_clarity: str
    ai_readiness: str
    marketing_budget: str
    content_frequency: str
    lead_sources: str


class ScoreView(BaseModel):
    authority_score: int
    content_score: int
    visibility_score: int
    readiness_score: int
    total_score: int
    status: str


class ReportView(BaseModel):
    summary: str
    pain_points: list[str]
    opportunities: list[str]
    recommendations: list[str]


class DashboardLeadDetail(BaseModel):
    lead: LeadSummary
    conversation: list[ChatHistoryItem]
    qualification: QualificationView | None
    score: ScoreView | None
    report: ReportView | None
    recommended_services: list[str]
