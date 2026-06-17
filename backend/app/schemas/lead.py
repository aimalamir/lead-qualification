from datetime import datetime

from pydantic import BaseModel, ConfigDict, HttpUrl


class LeadCreate(BaseModel):
    company_name: str
    website: HttpUrl
    industry: str
    company_size: str
    primary_service: str
    marketing_challenge: str


class LeadResponse(BaseModel):
    id: str
    success: bool = True


class LeadStartResponse(BaseModel):
    id: str
    pipeline_status: str = "NEW"
    success: bool = True


class LeadSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    company_name: str | None = None
    website: str | None = None
    industry: str | None = None
    company_size: str | None = None
    primary_service: str | None = None
    marketing_challenge: str | None = None
    first_name: str | None = None
    last_name: str | None = None
    work_email: str | None = None
    budget: str | None = None
    pipeline_status: str = "NEW"
    converted_at: datetime | None = None
    created_at: datetime
