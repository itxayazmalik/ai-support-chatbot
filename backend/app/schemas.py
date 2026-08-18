from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None


class MessageOut(BaseModel):
    id: str
    conversation_id: str
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class ConversationOut(BaseModel):
    id: str
    title: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConversationDetail(ConversationOut):
    messages: list[MessageOut] = []


class ConversationSummary(ConversationOut):
    last_message: str = ""
    last_role: Optional[str] = None
    message_count: int = 0


class KnowledgeItemIn(BaseModel):
    question: str
    answer: str
    category: str = "General"


class KnowledgeItemOut(KnowledgeItemIn):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TicketIn(BaseModel):
    conversation_id: Optional[str] = None
    email: str
    message: str


class TicketOut(TicketIn):
    id: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class TicketUpdate(BaseModel):
    status: str
