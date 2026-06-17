from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.models.lead import Lead
from app.models.message import Message
from app.schemas.chat import ChatHistoryItem, ChatMessageCreate, ChatMessageResponse
from app.services.openai_service import (
    COMPLETION_TOKEN,
    extract_lead_profile,
    generate_next_discovery_message,
)
from app.services.workflow_service import ensure_analysis_for_lead

router = APIRouter()


def _finalize_lead(db: Session, lead: Lead, conversation: list[dict[str, str]]) -> None:
    """Populate lead contact fields from the chat then run analysis/scoring."""
    profile = extract_lead_profile(conversation)
    lead.first_name = profile.get("first_name") or lead.first_name
    lead.last_name = profile.get("last_name") or lead.last_name
    lead.work_email = profile.get("work_email") or lead.work_email
    lead.company_name = profile.get("company_name") or lead.company_name
    lead.website = profile.get("website") or lead.website
    lead.industry = profile.get("industry") or lead.industry
    lead.company_size = profile.get("company_size") or lead.company_size
    lead.budget = profile.get("budget") or lead.budget
    lead.primary_service = profile.get("primary_service") or lead.primary_service
    lead.marketing_challenge = profile.get("marketing_challenge") or lead.marketing_challenge
    if lead.pipeline_status == "NEW":
        lead.pipeline_status = "QUALIFIED"
    db.add(lead)
    db.commit()
    ensure_analysis_for_lead(db=db, lead_id=lead.id, company_name=lead.company_name or "Prospect")


@router.post("/{lead_id}", response_model=ChatMessageResponse, status_code=status.HTTP_201_CREATED)
def store_chat_message(lead_id: str, payload: ChatMessageCreate, db: Session = Depends(get_db)) -> ChatMessageResponse:
    settings = get_settings()
    lead = db.scalar(select(Lead).where(Lead.id == lead_id))
    if lead is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    user_message = Message(lead_id=lead_id, role=payload.role, content=payload.content)
    db.add(user_message)
    db.commit()

    assistant_message = None
    completed = False
    assistant_count = 0
    if payload.role == "user":
        messages = db.scalars(select(Message).where(Message.lead_id == lead_id).order_by(Message.created_at.asc())).all()
        conversation = [{"role": msg.role, "content": msg.content} for msg in messages]
        assistant_count = sum(1 for msg in messages if msg.role == "assistant")

        if assistant_count >= settings.max_chat_questions:
            completed = True
        else:
            next_message = generate_next_discovery_message(
                conversation,
                max_questions=settings.max_chat_questions,
                min_qualification=settings.min_qualification_questions,
            )
            if COMPLETION_TOKEN in next_message:
                completed = True
                cleaned = next_message.replace(COMPLETION_TOKEN, "").strip()
                assistant_message = cleaned or None
                if assistant_message:
                    db.add(Message(lead_id=lead_id, role="assistant", content=assistant_message))
                    db.commit()
                    assistant_count += 1
            else:
                assistant_message = next_message
                db.add(Message(lead_id=lead_id, role="assistant", content=assistant_message))
                db.commit()
                assistant_count += 1

        if completed:
            conversation = [
                {"role": msg.role, "content": msg.content}
                for msg in db.scalars(
                    select(Message).where(Message.lead_id == lead_id).order_by(Message.created_at.asc())
                ).all()
            ]
            _finalize_lead(db=db, lead=lead, conversation=conversation)

    return ChatMessageResponse(
        success=True,
        assistant_message=assistant_message,
        question_count=assistant_count,
        max_questions=settings.max_chat_questions,
        completed=completed,
    )


@router.get("/{lead_id}", response_model=list[ChatHistoryItem])
def get_chat_history(lead_id: str, db: Session = Depends(get_db)) -> list[ChatHistoryItem]:
    settings = get_settings()
    lead = db.scalar(select(Lead).where(Lead.id == lead_id))
    if lead is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lead not found")

    messages = db.scalars(select(Message).where(Message.lead_id == lead_id).order_by(Message.created_at.asc())).all()
    if not messages:
        first_question = generate_next_discovery_message(
            [],
            max_questions=settings.max_chat_questions,
            min_qualification=settings.min_qualification_questions,
        )
        db.add(Message(lead_id=lead_id, role="assistant", content=first_question))
        db.commit()
        messages = db.scalars(select(Message).where(Message.lead_id == lead_id).order_by(Message.created_at.asc())).all()

    # Defensive de-duplication for dev-mode double fetches/race conditions.
    user_seen = False
    starter_content = messages[0].content if messages and messages[0].role == "assistant" else None
    duplicate_ids: list[str] = []
    for message in messages[1:]:
        if message.role == "user":
            user_seen = True
            break
        if not user_seen and message.role == "assistant" and starter_content and message.content == starter_content:
            duplicate_ids.append(message.id)

    if duplicate_ids:
        for message_id in duplicate_ids:
            duplicate = db.scalar(select(Message).where(Message.id == message_id))
            if duplicate is not None:
                db.delete(duplicate)
        db.commit()
        messages = db.scalars(select(Message).where(Message.lead_id == lead_id).order_by(Message.created_at.asc())).all()

    return [ChatHistoryItem.model_validate(msg) for msg in messages]
