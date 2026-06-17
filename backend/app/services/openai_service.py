import json
import re

from app.core.config import get_settings

COMPLETION_TOKEN = "[[COMPLETE]]"

INTAKE_QUESTIONS = [
    "Hi! I'm the GeoRank AI strategist and I'll build your free AI-visibility snapshot. First, what's your name?",
    "Great to meet you! What's the best work email to send your audit to?",
    "Which company or website should I analyze? Please share the URL.",
    "What industry are you in?",
    "Roughly what's your monthly marketing budget?",
    "Lastly for the basics - what's the main goal you're hoping GEO can help you achieve?",
]

QUALIFICATION_QUESTIONS = [
    "How do customers currently find your business?",
    "Do you currently invest in SEO or content marketing?",
    "How often do you publish high-quality content?",
    "Have you measured your visibility inside tools like ChatGPT or Perplexity?",
    "Which channels generate the most revenue for you right now?",
]

CLOSING_MESSAGE = (
    "Thank you - that's everything I need! I'm putting together your GEO visibility "
    f"snapshot now and our team will follow up with the next steps. {COMPLETION_TOKEN}"
)


def _try_client():
    settings = get_settings()
    if not settings.openai_api_key:
        return None
    try:
        from openai import OpenAI
    except Exception:
        return None
    return OpenAI(api_key=settings.openai_api_key)


def _normalize_level(text: str, default: str = "medium") -> str:
    lowered = text.strip().lower()
    if lowered in {"excellent", "strong", "good", "medium", "weak", "poor"}:
        return lowered
    if "excellent" in lowered:
        return "excellent"
    if "strong" in lowered or "high" in lowered:
        return "strong"
    if "good" in lowered:
        return "good"
    if "weak" in lowered or "low" in lowered:
        return "weak"
    if "poor" in lowered:
        return "poor"
    if "medium" in lowered or "moderate" in lowered:
        return "medium"
    return default


def _normalize_budget(text: str) -> str:
    lowered = text.strip().lower()
    if not lowered:
        return "unknown"
    if any(token in lowered for token in ["<$1,000", "<$1000", "below 1000", "under 1000", "less than 1000"]):
        return "<$1,000"
    if any(token in lowered for token in ["$1,000-$3,000", "$1000-$3000", "1000-3000", "1k-3k"]):
        return "$1,000-$3,000"
    if any(token in lowered for token in ["$3,000-$7,500", "$3000-$7500", "3000-7500"]):
        return "$3,000-$7,500"
    if any(token in lowered for token in ["$7,500-$15,000", "$7500-$15000", "7500-15000"]):
        return "$7,500-$15,000"
    if any(token in lowered for token in ["$15,000+", "$15000+", "15000+"]):
        return "$15,000+"
    if any(token in lowered for token in ["unknown", "not sure", "n/a", "na"]):
        return "unknown"
    return text.strip()


def generate_next_discovery_message(
    conversation: list[dict[str, str]],
    max_questions: int = 12,
    min_qualification: int = 4,
) -> str:
    """Return the next assistant message for the two-phase intake + qualification chat.

    Phase 1 collects the prospect's name, work email, website, industry, budget and goal.
    Phase 2 asks dynamic sales-qualification questions. The returned string may contain
    COMPLETION_TOKEN to signal the conversation is finished.
    """
    asked = sum(1 for msg in conversation if msg["role"] == "assistant")

    # Always open with a friendly, deterministic greeting + first intake question.
    if not conversation or asked == 0:
        return INTAKE_QUESTIONS[0]

    client = _try_client()
    if client is None:
        if asked < len(INTAKE_QUESTIONS):
            return INTAKE_QUESTIONS[asked]
        qualification_index = asked - len(INTAKE_QUESTIONS)
        target_qualification = min(len(QUALIFICATION_QUESTIONS), max(min_qualification, 0))
        if qualification_index < target_qualification:
            return QUALIFICATION_QUESTIONS[qualification_index]
        return CLOSING_MESSAGE

    settings = get_settings()
    transcript = "\n".join([f'{msg["role"]}: {msg["content"]}' for msg in conversation[-16:]])
    system_prompt = (
        "You are GeoRank's friendly AI sales strategist running a lead intake chat on the website. "
        "The conversation has two phases.\n"
        "Phase 1 (intake): collect, one short question at a time and in this order, any of these still missing: "
        "first name, work email, company website URL, industry, monthly marketing budget, and main goal. "
        "Do not re-ask anything the user already answered.\n"
        "Phase 2 (qualification): once Phase 1 is complete, ask concise sales-qualification questions about "
        "SEO maturity, content cadence, authority/backlinks, brand entity clarity, and AI/LLM visibility readiness, "
        "plus any follow-up that helps qualify the lead.\n"
        f"Ask at least {min_qualification} qualification questions, and never exceed {max_questions} total questions.\n"
        f"When you have all Phase 1 data and enough qualification answers, reply with a short friendly closing "
        f"message and append the exact token {COMPLETION_TOKEN} at the very end.\n"
        f"You have already asked {asked} questions. Reply with ONLY the next message text (one question), no preamble."
    )
    response = client.responses.create(
        model=settings.openai_model,
        instructions=system_prompt,
        input=transcript,
        temperature=0.4,
        max_output_tokens=160,
    )
    text = (response.output_text or "").strip()
    if not text:
        if asked < len(INTAKE_QUESTIONS):
            return INTAKE_QUESTIONS[asked]
        return "Could you tell me a bit more about your current marketing efforts?"
    return text


def extract_lead_profile(conversation: list[dict[str, str]]) -> dict[str, str]:
    """Extract the contact/company fields the AI gathered during Phase 1 intake."""
    user_messages = [msg["content"] for msg in conversation if msg["role"] == "user"]
    joined = "\n".join(user_messages)

    email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.-]+", joined)
    url_match = re.search(r"(https?://[^\s]+|(?:www\.)?[\w-]+\.[a-z]{2,}(?:/[^\s]*)?)", joined, re.IGNORECASE)
    email = email_match.group(0) if email_match else ""
    website = ""
    if url_match:
        website = url_match.group(0)
        if not website.startswith("http"):
            website = f"https://{website}"

    client = _try_client()
    if client is None:
        first_name = user_messages[0].strip().split(" ")[0] if user_messages else ""
        last_name = ""
        if user_messages:
            parts = user_messages[0].strip().split(" ")
            if len(parts) > 1:
                last_name = parts[-1]
        return {
            "first_name": first_name[:120],
            "last_name": last_name[:120],
            "work_email": email[:255],
            "company_name": (first_name or "Prospect")[:255],
            "website": website[:500],
            "industry": "",
            "company_size": "",
            "budget": _normalize_budget(joined),
            "primary_service": "",
            "marketing_challenge": "",
        }

    settings = get_settings()
    transcript = "\n".join([f'{msg["role"]}: {msg["content"]}' for msg in conversation])
    prompt = (
        "From this lead intake conversation, extract a strict JSON object with keys: "
        "first_name, last_name, work_email, company_name, website, industry, company_size, "
        "budget, primary_service, marketing_challenge. "
        "Use the company name or domain for company_name when available. "
        "Leave a field as an empty string if it was not provided.\n\n"
        f"{transcript}"
    )
    response = client.responses.create(
        model=settings.openai_model,
        input=prompt,
        temperature=0.1,
        max_output_tokens=300,
    )
    text = (response.output_text or "").strip()
    try:
        parsed = json.loads(text)
    except Exception:
        parsed = {}

    def field(key: str, fallback: str = "") -> str:
        value = parsed.get(key)
        return str(value).strip() if value else fallback

    company = field("company_name") or field("first_name") or "Prospect"
    return {
        "first_name": field("first_name")[:120],
        "last_name": field("last_name")[:120],
        "work_email": (field("work_email") or email)[:255],
        "company_name": company[:255],
        "website": (field("website") or website)[:500],
        "industry": field("industry")[:255],
        "company_size": field("company_size")[:100],
        "budget": (field("budget") or _normalize_budget(joined))[:100],
        "primary_service": field("primary_service")[:255],
        "marketing_challenge": field("marketing_challenge"),
    }


def extract_qualification(conversation: list[dict[str, str]]) -> dict[str, str]:
    client = _try_client()
    transcript = "\n".join([f'{msg["role"]}: {msg["content"]}' for msg in conversation])

    if client is None:
        text = transcript.lower()
        seo = "weak"
        content = "weak"
        authority = "weak"
        budget = "unknown"
        frequency = "unknown"
        sources = "unknown"

        if any(token in text for token in ["no seo", "don't do seo", "do not invest"]):
            seo = "weak"
        elif any(token in text for token in ["strong seo", "seo agency", "in-house seo"]):
            seo = "strong"

        if any(token in text for token in ["weekly", "daily"]):
            content = "strong"
            frequency = "weekly"
        elif "monthly" in text:
            content = "medium"
            frequency = "monthly"
        elif any(token in text for token in ["rarely", "never publish", "dont do content", "don't do content", "no content"]):
            content = "weak"

        if any(token in text for token in ["high authority", "well known", "strong brand"]):
            authority = "strong"
        elif any(token in text for token in ["new brand", "low authority", "unknown brand"]):
            authority = "weak"

        if "referral" in text:
            sources = "referrals"
        elif "paid ads" in text or "google ads" in text:
            sources = "paid ads"
        elif "organic" in text:
            sources = "organic search"

        entity_clarity = "weak"
        ai_readiness = "weak"

        if any(token in text for token in ["structured data", "schema", "entity", "knowledge graph"]):
            entity_clarity = "strong"
        elif any(token in text for token in ["unclear positioning", "mixed messaging", "no schema"]):
            entity_clarity = "weak"

        if any(token in text for token in ["chatgpt", "perplexity", "gemini", "ai visibility", "llm"]):
            ai_readiness = "strong"
        elif any(token in text for token in ["not ready for ai", "no ai strategy", "never measured ai"]):
            ai_readiness = "poor"

        if any(token in text for token in ["<$1,000", "<$1000", "below 1000", "under 1000", "less than 1000"]):
            budget = "<$1,000"
        elif any(token in text for token in ["$1,000-$3,000", "$1000-$3000", "1000-3000", "1k-3k"]):
            budget = "$1,000-$3,000"
        elif any(token in text for token in ["$3,000-$7,500", "$3000-$7500", "3000-7500"]):
            budget = "$3,000-$7,500"
        elif any(token in text for token in ["$7,500-$15,000", "$7500-$15000", "7500-15000"]):
            budget = "$7,500-$15,000"
        elif any(token in text for token in ["$15,000+", "$15000+", "15000+"]):
            budget = "$15,000+"

        return {
            "seo_maturity": seo,
            "content_maturity": content,
            "authority_level": authority,
            "entity_clarity": entity_clarity,
            "ai_readiness": ai_readiness,
            "marketing_budget": budget,
            "content_frequency": frequency,
            "lead_sources": sources,
        }

    settings = get_settings()
    prompt = (
        "Extract lead qualification fields from the conversation. Return strict JSON with keys: "
        "seo_maturity, content_maturity, authority_level, entity_clarity, ai_readiness, marketing_budget, "
        "content_frequency, lead_sources. Use levels from [excellent, strong, good, medium, weak, poor]. "
        "When unknown, use weak for maturity fields and unknown for free text fields.\n\n"
        f"{transcript}"
    )
    response = client.responses.create(
        model=settings.openai_model,
        input=prompt,
        temperature=0.1,
        max_output_tokens=300,
    )
    text = (response.output_text or "").strip()
    try:
        parsed = json.loads(text)
    except Exception:
        parsed = {}

    return {
        "seo_maturity": _normalize_level(str(parsed.get("seo_maturity", "weak")), default="weak"),
        "content_maturity": _normalize_level(str(parsed.get("content_maturity", "weak")), default="weak"),
        "authority_level": _normalize_level(str(parsed.get("authority_level", "weak")), default="weak"),
        "entity_clarity": _normalize_level(str(parsed.get("entity_clarity", "weak")), default="weak"),
        "ai_readiness": _normalize_level(str(parsed.get("ai_readiness", "weak")), default="weak"),
        "marketing_budget": _normalize_budget(str(parsed.get("marketing_budget", "unknown"))),
        "content_frequency": str(parsed.get("content_frequency", "unknown")),
        "lead_sources": str(parsed.get("lead_sources", "unknown")),
    }


def generate_report(
    company_name: str,
    qualification: dict[str, str],
    score: dict[str, int | str],
) -> dict[str, str | list[str]]:
    client = _try_client()
    if client is None:
        status = score["status"]
        return {
            "summary": (
                f"{company_name} has a GEO readiness score of {score['total_score']} ({status}). "
                "The business should improve authority signals and AI-citable content consistency."
            ),
            "pain_points": [
                "Low visibility in answer engines for commercial queries",
                "Insufficient authoritative citations and entity signals",
                "Inconsistent content production for topical coverage",
            ],
            "opportunities": [
                "Create comparison and category pages optimized for AI citations",
                "Strengthen knowledge graph and schema consistency",
                "Publish expert-led content tied to high-intent prompts",
            ],
            "recommendations": [
                "Run a 90-day GEO sprint with weekly citation tracking",
                "Launch authority outreach to earn trusted mentions",
                "Build an AI visibility dashboard for key queries",
            ],
        }

    settings = get_settings()
    prompt = (
        "Create a GEO audit report in strict JSON with keys: summary, pain_points, opportunities, recommendations. "
        "Use concise business language. Lists should contain 3 items each.\n\n"
        f"Company: {company_name}\nQualification: {qualification}\nScore: {score}"
    )
    response = client.responses.create(
        model=settings.openai_model,
        input=prompt,
        temperature=0.4,
        max_output_tokens=500,
    )
    text = (response.output_text or "").strip()
    try:
        parsed = json.loads(text)
    except Exception:
        parsed = {}

    return {
        "summary": str(parsed.get("summary", f"{company_name} has moderate GEO potential and needs stronger AI visibility.")),
        "pain_points": list(parsed.get("pain_points", ["Limited AI citation visibility", "Weak authority distribution", "Underdeveloped GEO content system"])),
        "opportunities": list(parsed.get("opportunities", ["Category-level answer optimization", "Entity consistency improvements", "Competitive AI mention capture"])),
        "recommendations": list(parsed.get("recommendations", ["Prioritize GEO roadmap execution", "Deploy authority-building campaigns", "Measure weekly GEO movement"])),
    }
