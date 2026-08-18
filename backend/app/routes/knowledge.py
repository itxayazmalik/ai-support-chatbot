from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import require_admin
from ..db import get_db
from ..models import KnowledgeItem
from ..schemas import KnowledgeItemIn, KnowledgeItemOut

router = APIRouter(tags=["knowledge"])


@router.get("/api/knowledge", response_model=list[KnowledgeItemOut])
def list_knowledge(db: Session = Depends(get_db)):
    return db.query(KnowledgeItem).order_by(KnowledgeItem.category, KnowledgeItem.question).all()


@router.post("/api/knowledge", response_model=KnowledgeItemOut, dependencies=[Depends(require_admin)])
def create_knowledge(item: KnowledgeItemIn, db: Session = Depends(get_db)):
    db_item = KnowledgeItem(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.put("/api/knowledge/{item_id}", response_model=KnowledgeItemOut, dependencies=[Depends(require_admin)])
def update_knowledge(item_id: str, item: KnowledgeItemIn, db: Session = Depends(get_db)):
    db_item = db.query(KnowledgeItem).filter(KnowledgeItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Knowledge item not found")
    for field, value in item.model_dump().items():
        setattr(db_item, field, value)
    db.commit()
    db.refresh(db_item)
    return db_item


@router.delete("/api/knowledge/{item_id}", dependencies=[Depends(require_admin)])
def delete_knowledge(item_id: str, db: Session = Depends(get_db)):
    db_item = db.query(KnowledgeItem).filter(KnowledgeItem.id == item_id).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Knowledge item not found")
    db.delete(db_item)
    db.commit()
    return {"ok": True}
