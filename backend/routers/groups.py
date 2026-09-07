from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database import get_db
from deps import get_group_or_404
from models import Note, NoteGroup
from schemas import GroupCreate, GroupOut

router = APIRouter(prefix="/api/groups", tags=["groups"])


@router.post("", response_model=GroupOut, status_code=status.HTTP_201_CREATED)
def create_group(payload: GroupCreate, db: Session = Depends(get_db)):
    notes = db.query(Note).filter(Note.id.in_(payload.note_ids)).all()
    if len(notes) != len(set(payload.note_ids)):
        raise HTTPException(status_code=404, detail="One or more notes not found")

    group = NoteGroup(name=payload.name)
    group.notes = notes
    db.add(group)
    db.commit()
    db.refresh(group)
    return group


@router.get("", response_model=list[GroupOut])
def list_groups(db: Session = Depends(get_db)):
    return db.query(NoteGroup).order_by(NoteGroup.created_at.desc()).all()


@router.get("/{group_id}", response_model=GroupOut)
def get_group(group: NoteGroup = Depends(get_group_or_404)):
    return group


@router.delete("/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_group(group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)):
    db.delete(group)
    db.commit()
