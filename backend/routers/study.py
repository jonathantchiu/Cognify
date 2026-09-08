"""Study material endpoints for notes and groups.

Every StudyKind gets the same three routes (generate, latest, history) under
both ``/api/notes/{id}`` and ``/api/groups/{id}``; they are registered in a
loop rather than written out eighteen times.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from deps import combined_content, get_group_or_404, get_note_or_404
from models import Note, NoteGroup
from services import study
from services.study import StudyKind

router = APIRouter(tags=["study"])


def _register_note_routes(kind: StudyKind) -> None:
    base = f"/api/notes/{{note_id}}/{kind.slug}"

    @router.post(base, response_model=kind.schema, name=f"generate_note_{kind.slug}")
    def generate(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
        return study.generate(kind, db, note.content, note_id=note.id)

    @router.get(f"{base}/latest", response_model=kind.schema, name=f"latest_note_{kind.slug}")
    def latest(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
        return study.latest(kind, db, note_id=note.id)

    @router.get(
        f"{base}/history",
        response_model=list[kind.set_schema],
        name=f"history_note_{kind.slug}",
    )
    def history(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
        return study.history(kind, db, note_id=note.id)


def _register_group_routes(kind: StudyKind) -> None:
    base = f"/api/groups/{{group_id}}/{kind.slug}"

    @router.post(base, response_model=kind.schema, name=f"generate_group_{kind.slug}")
    def generate(group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)):
        return study.generate(kind, db, combined_content(group), group_id=group.id)

    @router.get(f"{base}/latest", response_model=kind.schema, name=f"latest_group_{kind.slug}")
    def latest(group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)):
        return study.latest(kind, db, group_id=group.id)

    @router.get(
        f"{base}/history",
        response_model=list[kind.set_schema],
        name=f"history_group_{kind.slug}",
    )
    def history(group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)):
        return study.history(kind, db, group_id=group.id)


for _kind in study.ALL_KINDS:
    _register_note_routes(_kind)
    _register_group_routes(_kind)
