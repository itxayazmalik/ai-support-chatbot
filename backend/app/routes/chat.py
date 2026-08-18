import json

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from ..config import BRAND_NAME
from ..db import get_db
from ..models import Conversation, KnowledgeItem, Message
from ..schemas import ChatRequest
from ..services.gemini import stream_response
from ..services.prompts import build_history, build_system_prompt

router = APIRouter(tags=["chat"])


@router.post("/api/chat")
def chat(req: ChatRequest, db: Session = Depends(get_db)):
    conv = None
    if req.conversation_id:
        conv = db.query(Conversation).filter(Conversation.id == req.conversation_id).first()
    if conv is None:
        conv = Conversation()
        db.add(conv)
        db.flush()

    if conv.title == "New conversation":
        conv.title = req.message.strip()[:60]

    db.add(Message(conversation_id=conv.id, role="user", content=req.message))
    db.commit()

    history_msgs = (
        db.query(Message)
        .filter(Message.conversation_id == conv.id)
        .order_by(Message.created_at.asc())
        .all()
    )
    history = build_history(history_msgs)
    system_prompt = build_system_prompt(BRAND_NAME, db.query(KnowledgeItem).all())

    def event_stream():
        buffer: list[str] = []
        try:
            for chunk in stream_response(history, system_prompt):
                buffer.append(chunk)
                yield f"data: {json.dumps({'delta': chunk})}\n\n"
        finally:
            text = "".join(buffer).strip()
            if text:
                db.add(Message(conversation_id=conv.id, role="assistant", content=text))
                db.commit()
            yield f"data: {json.dumps({'type': 'done', 'conversation_id': conv.id})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
