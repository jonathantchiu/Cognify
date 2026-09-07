"""Shared FastAPI dependencies and lookup helpers."""

from fastapi import Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Note, NoteGroup


def get_note_or_404(note_id: int, db: Session = Depends(get_db)) -> Note:
    note = db.query(Note).filter(Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    return note


def get_group_or_404(group_id: int, db: Session = Depends(get_db)) -> NoteGroup:
    group = db.query(NoteGroup).filter(NoteGroup.id == group_id).first()
    if not group:
        raise HTTPException(status_code=404, detail="Group not found")
    return group


def combined_content(group: NoteGroup) -> str:
    """Join every note in a group into one prompt body."""
    if not group.notes:
        raise HTTPException(status_code=400, detail="Group has no notes")
    return "\n\n---\n\n".join(n.content for n in group.notes)
