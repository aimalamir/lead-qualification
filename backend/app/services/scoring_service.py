from dataclasses import dataclass


@dataclass(frozen=True)
class ScoreWeights:
    content_coverage: int = 30
    authority_signals: int = 30
    entity_clarity: int = 20
    ai_readiness: int = 20


WEIGHTS = ScoreWeights()


def _normalized_token(value: str) -> str:
    return value.strip().lower()


def level_to_weighted_score(level: str, weight: int) -> int:
    normalized = _normalized_token(level)
    if normalized in {"excellent"}:
        return weight
    if normalized in {"strong", "high"}:
        return round(weight * 0.83)
    if normalized in {"good"}:
        return round(weight * 0.75)
    if normalized in {"medium", "moderate"}:
        return round(weight * 0.60)
    if normalized in {"weak", "low"}:
        return round(weight * 0.33)
    if normalized in {"poor"}:
        return round(weight * 0.25)
    # Unknown/ambiguous responses should not score like "medium".
    return round(weight * 0.33)


def marketing_budget_adjustment(marketing_budget: str) -> int:
    normalized = _normalized_token(marketing_budget).replace(" ", "")
    if not normalized or normalized in {"unknown", "n/a", "na", "none", "notsure"}:
        return -8

    if any(token in normalized for token in {"<$1,000", "<$1000", "below$1,000", "below$1000", "under$1,000", "under$1000", "lessthan$1,000", "lessthan$1000"}):
        return -10
    if "$1,000-$3,000" in normalized or "$1000-$3000" in normalized:
        return -6
    if any(token in normalized for token in {"$15,000+", "$15000+", "15000+"}):
        return 2

    return 0


def compute_geo_score(
    authority_level: str,
    content_maturity: str,
    entity_clarity: str,
    ai_readiness: str,
    marketing_budget: str,
) -> dict[str, int | str]:
    authority_score = level_to_weighted_score(authority_level, WEIGHTS.authority_signals)
    content_score = level_to_weighted_score(content_maturity, WEIGHTS.content_coverage)
    visibility_score = level_to_weighted_score(entity_clarity, WEIGHTS.entity_clarity)
    readiness_score = level_to_weighted_score(ai_readiness, WEIGHTS.ai_readiness)
    base_total = authority_score + content_score + visibility_score + readiness_score
    total_score = max(0, min(100, base_total + marketing_budget_adjustment(marketing_budget)))

    if total_score >= 80:
        status = "HOT"
    elif total_score >= 60:
        status = "WARM"
    else:
        status = "COLD"

    return {
        "authority_score": authority_score,
        "content_score": content_score,
        "visibility_score": visibility_score,
        "readiness_score": readiness_score,
        "total_score": total_score,
        "status": status,
    }
