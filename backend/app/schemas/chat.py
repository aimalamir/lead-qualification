from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class ChatMessageCreate(BaseModel):
    role: Literal["user", "assistant"] = "user"
    content: str = Field(min_length=1, max_length=4000)


class ChatMessageResponse(BaseModel):
    success: bool = True
    assistant_message: str | None = None
    question_count: int = 0
    max_questions: int = 5
    completed: bool = False


class ChatHistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    role: Literal["user", "assistant"]
    content: str
    created_at: datetime
