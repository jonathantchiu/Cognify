from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from database import get_db
from deps import get_note_or_404
from models import Note
from schemas import NoteCreate, NoteOut, NoteUpdate

router = APIRouter(prefix="/api/notes", tags=["notes"])


@router.post("", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    note = Note(title=payload.title, content=payload.content)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.get("", response_model=list[NoteOut])
def list_notes(db: Session = Depends(get_db)):
    return db.query(Note).order_by(Note.created_at.desc()).all()


@router.get("/{note_id}", response_model=NoteOut)
def get_note(note: Note = Depends(get_note_or_404)):
    return note


@router.put("/{note_id}", response_model=NoteOut)
def update_note(
    payload: NoteUpdate, note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)
):
    note.title = payload.title
    note.content = payload.content
    db.commit()
    db.refresh(note)
    return note


@router.delete("/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
    db.delete(note)
    db.commit()
