from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

import migrations
from config import get_settings
from database import Base, engine, get_db
from deps import combined_content, get_group_or_404, get_note_or_404
from models import Note, NoteGroup
from schemas import (
    FlashcardSetOut,
    FlashcardsOut,
    GroupCreate,
    GroupOut,
    NoteCreate,
    NoteOut,
    NoteUpdate,
    QuizOut,
    StudyPlanOut,
)
from services import study


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    migrations.run_all(engine)
    yield


app = FastAPI(title="Cognify API", version="0.2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(status_code=503, detail="Database unavailable") from None
    return {"ok": True}


@app.post("/api/notes", response_model=NoteOut, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    note = Note(title=payload.title, content=payload.content)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@app.get("/api/notes", response_model=list[NoteOut])
def list_notes(db: Session = Depends(get_db)):
    return db.query(Note).order_by(Note.created_at.desc()).all()


@app.get("/api/notes/{note_id}", response_model=NoteOut)
def get_note(note: Note = Depends(get_note_or_404)):
    return note


@app.put("/api/notes/{note_id}", response_model=NoteOut)
def update_note(
    payload: NoteUpdate, note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)
):
    note.title = payload.title
    note.content = payload.content
    db.commit()
    db.refresh(note)
    return note


@app.delete("/api/notes/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
    db.delete(note)
    db.commit()


@app.post("/api/notes/{note_id}/flashcards", response_model=FlashcardsOut)
def generate_flashcards(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
    return study.generate(study.FLASHCARDS, db, note.content, note_id=note.id)


@app.get("/api/notes/{note_id}/flashcards/latest", response_model=FlashcardsOut)
def get_latest_flashcards(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
    return study.latest(study.FLASHCARDS, db, note_id=note.id)


@app.get("/api/notes/{note_id}/flashcards/history", response_model=list[FlashcardSetOut])
def list_flashcard_history(
    note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)
):
    return [
        FlashcardSetOut(
            id=row.id, note_id=row.note_id, created_at=row.created_at, flashcards=data.flashcards
        )
        for row, data in study.history(study.FLASHCARDS, db, note_id=note.id)
    ]


@app.post("/api/notes/{note_id}/quiz", response_model=QuizOut)
def generate_quiz(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
    return study.generate(study.QUIZ, db, note.content, note_id=note.id)


@app.get("/api/notes/{note_id}/quiz/latest", response_model=QuizOut)
def get_latest_quiz(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
    return study.latest(study.QUIZ, db, note_id=note.id)


@app.post("/api/notes/{note_id}/study-plan", response_model=StudyPlanOut)
def generate_study_plan(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
    return study.generate(study.STUDY_PLAN, db, note.content, note_id=note.id)


@app.get("/api/notes/{note_id}/study-plan/latest", response_model=StudyPlanOut)
def get_latest_study_plan(note: Note = Depends(get_note_or_404), db: Session = Depends(get_db)):
    return study.latest(study.STUDY_PLAN, db, note_id=note.id)


# ── Group endpoints ─────────────────────────────────────────────


@app.post("/api/groups", response_model=GroupOut, status_code=status.HTTP_201_CREATED)
def create_group(payload: GroupCreate, db: Session = Depends(get_db)):
    notes = db.query(Note).filter(Note.id.in_(payload.note_ids)).all()
    if len(notes) != len(payload.note_ids):
        raise HTTPException(status_code=404, detail="One or more notes not found")

    group = NoteGroup(name=payload.name)
    group.notes = notes
    db.add(group)
    db.commit()
    db.refresh(group)
    return group


@app.get("/api/groups", response_model=list[GroupOut])
def list_groups(db: Session = Depends(get_db)):
    return db.query(NoteGroup).order_by(NoteGroup.created_at.desc()).all()


@app.get("/api/groups/{group_id}", response_model=GroupOut)
def get_group(group: NoteGroup = Depends(get_group_or_404)):
    return group


@app.delete("/api/groups/{group_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_group(
    group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)
):
    db.delete(group)
    db.commit()


@app.post("/api/groups/{group_id}/flashcards", response_model=FlashcardsOut)
def generate_group_flashcards(
    group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)
):
    return study.generate(study.FLASHCARDS, db, combined_content(group), group_id=group.id)


@app.get("/api/groups/{group_id}/flashcards/latest", response_model=FlashcardsOut)
def get_latest_group_flashcards(
    group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)
):
    return study.latest(study.FLASHCARDS, db, group_id=group.id)


@app.post("/api/groups/{group_id}/quiz", response_model=QuizOut)
def generate_group_quiz(
    group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)
):
    return study.generate(study.QUIZ, db, combined_content(group), group_id=group.id)


@app.get("/api/groups/{group_id}/quiz/latest", response_model=QuizOut)
def get_latest_group_quiz(
    group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)
):
    return study.latest(study.QUIZ, db, group_id=group.id)


@app.post("/api/groups/{group_id}/study-plan", response_model=StudyPlanOut)
def generate_group_study_plan(
    group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)
):
    return study.generate(study.STUDY_PLAN, db, combined_content(group), group_id=group.id)


@app.get("/api/groups/{group_id}/study-plan/latest", response_model=StudyPlanOut)
def get_latest_group_study_plan(
    group: NoteGroup = Depends(get_group_or_404), db: Session = Depends(get_db)
):
    return study.latest(study.STUDY_PLAN, db, group_id=group.id)
