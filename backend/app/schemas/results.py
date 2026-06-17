from pydantic import BaseModel


class ResultResponse(BaseModel):
    score: int
    status: str
    summary: str
    pain_points: list[str]
    opportunities: list[str]
    recommendations: list[str]
