from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import require_admin
from ..db import get_db
from ..models import Ticket
from ..schemas import TicketIn, TicketOut, TicketUpdate

router = APIRouter(tags=["tickets"])


@router.post("/api/tickets", response_model=TicketOut)
def create_ticket(ticket: TicketIn, db: Session = Depends(get_db)):
    db_ticket = Ticket(**ticket.model_dump())
    db.add(db_ticket)
    db.commit()
    db.refresh(db_ticket)
    return db_ticket


@router.get("/api/tickets", response_model=list[TicketOut], dependencies=[Depends(require_admin)])
def list_tickets(db: Session = Depends(get_db)):
    return db.query(Ticket).order_by(Ticket.created_at.desc()).all()


@router.patch("/api/tickets/{ticket_id}", response_model=TicketOut, dependencies=[Depends(require_admin)])
def update_ticket(ticket_id: str, update: TicketUpdate, db: Session = Depends(get_db)):
    db_ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not db_ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    db_ticket.status = update.status
    db.commit()
    db.refresh(db_ticket)
    return db_ticket
