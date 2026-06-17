from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.message import Message
from app.models.qualification import Qualification
from app.models.report import Report
from app.models.score import Score
from app.services.openai_service import extract_qualification, generate_report
from app.services.scoring_service import compute_geo_score


def ensure_analysis_for_lead(db: Session, lead_id: str, company_name: str) -> tuple[Qualification, Score, Report]:
    qualification = db.scalar(select(Qualification).where(Qualification.lead_id == lead_id))
    score = db.scalar(select(Score).where(Score.lead_id == lead_id))
    report = db.scalar(select(Report).where(Report.lead_id == lead_id))

    if qualification is None:
        messages = db.scalars(select(Message).where(Message.lead_id == lead_id).order_by(Message.created_at.asc())).all()
        conversation = [{"role": msg.role, "content": msg.content} for msg in messages]
        payload = extract_qualification(conversation)
        qualification = Qualification(lead_id=lead_id, **payload)
        db.add(qualification)
        db.commit()
        db.refresh(qualification)

    score_payload = compute_geo_score(
        authority_level=qualification.authority_level,
        content_maturity=qualification.content_maturity,
        entity_clarity=qualification.entity_clarity,
        ai_readiness=qualification.ai_readiness,
        marketing_budget=qualification.marketing_budget,
    )
    if score is None:
        score = Score(lead_id=lead_id, **score_payload)
        db.add(score)
    else:
        score.authority_score = int(score_payload["authority_score"])
        score.content_score = int(score_payload["content_score"])
        score.visibility_score = int(score_payload["visibility_score"])
        score.readiness_score = int(score_payload["readiness_score"])
        score.total_score = int(score_payload["total_score"])
        score.status = str(score_payload["status"])
    db.commit()
    db.refresh(score)

    if report is None:
        report_payload = generate_report(
            company_name=company_name,
            qualification={
                "seo_maturity": qualification.seo_maturity,
                "content_maturity": qualification.content_maturity,
                "authority_level": qualification.authority_level,
                "entity_clarity": qualification.entity_clarity,
                "ai_readiness": qualification.ai_readiness,
                "marketing_budget": qualification.marketing_budget,
                "content_frequency": qualification.content_frequency,
                "lead_sources": qualification.lead_sources,
            },
            score={
                "authority_score": score.authority_score,
                "content_score": score.content_score,
                "visibility_score": score.visibility_score,
                "readiness_score": score.readiness_score,
                "total_score": score.total_score,
                "status": score.status,
            },
        )
        report = Report(lead_id=lead_id, **report_payload)
        db.add(report)
        db.commit()
        db.refresh(report)

    return qualification, score, report


def recommended_services_from_qualification(qualification: Qualification | None) -> list[str]:
    if qualification is None:
        return ["GEO Audit & Strategy", "AI-Cited Content", "AI Rank Tracking"]

    recommendations: list[str] = []
    if qualification.seo_maturity in {"weak", "medium"}:
        recommendations.append("GEO Audit & Strategy")
        recommendations.append("Entity SEO")
    if qualification.entity_clarity in {"weak", "medium", "poor"}:
        recommendations.append("Entity SEO")
    if qualification.content_maturity in {"weak", "medium"}:
        recommendations.append("AI-Cited Content")
    if qualification.authority_level in {"weak", "medium", "poor"}:
        recommendations.append("Citation Building")
    if qualification.ai_readiness in {"weak", "medium", "poor"}:
        recommendations.append("AI Rank Tracking")

    recommendations.append("AI Rank Tracking")
    # De-duplicate while preserving order.
    return list(dict.fromkeys(recommendations))
