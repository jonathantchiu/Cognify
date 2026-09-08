"""Generation and persistence of AI study materials.

Flashcards, quizzes and study plans all follow the same lifecycle: build a
prompt from note content, call OpenAI, validate the JSON, persist it. This
module captures that once so the routers stay thin.
"""

from collections.abc import Callable
from dataclasses import dataclass

from fastapi import HTTPException
from openai import OpenAIError
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import Base
from models import FlashcardSet, QuizSet, StudyPlan
from openai_client import create_flashcards, create_quiz, create_study_plan
from schemas import (
    FlashcardSetOut,
    FlashcardsOut,
    QuizOut,
    QuizSetOut,
    StudyPlanOut,
    StudyPlanSetOut,
    StudySetMeta,
)


@dataclass(frozen=True)
class StudyKind:
    slug: str
    label: str
    model: type[Base]
    schema: type[BaseModel]
    set_schema: type[StudySetMeta]
    generate: Callable[[str], BaseModel]


FLASHCARDS = StudyKind(
    "flashcards", "flashcards", FlashcardSet, FlashcardsOut, FlashcardSetOut, create_flashcards
)
QUIZ = StudyKind("quiz", "quiz", QuizSet, QuizOut, QuizSetOut, create_quiz)
STUDY_PLAN = StudyKind(
    "study-plan", "study plan", StudyPlan, StudyPlanOut, StudyPlanSetOut, create_study_plan
)

ALL_KINDS = (FLASHCARDS, QUIZ, STUDY_PLAN)


def _owner_filter(kind: StudyKind, note_id: int | None, group_id: int | None):
    if (note_id is None) == (group_id is None):
        raise ValueError("Exactly one of note_id or group_id must be given")
    if note_id is not None:
        return kind.model.note_id == note_id
    return kind.model.group_id == group_id


def generate(
    kind: StudyKind,
    db: Session,
    content: str,
    *,
    note_id: int | None = None,
    group_id: int | None = None,
) -> BaseModel:
    """Call the model for ``kind`` and persist the result against a note or group."""
    try:
        result = kind.generate(content)
    except ValueError as e:
        raise HTTPException(status_code=502, detail=f"AI output invalid: {e}") from e
    except OpenAIError as e:
        raise HTTPException(status_code=502, detail=str(e)) from e

    row = kind.model(note_id=note_id, group_id=group_id, json_data=result.model_dump())
    db.add(row)
    db.commit()
    return result


def _ordered_query(kind: StudyKind, db: Session, note_id: int | None, group_id: int | None):
    return (
        db.query(kind.model)
        .filter(_owner_filter(kind, note_id, group_id))
        .order_by(kind.model.created_at.desc(), kind.model.id.desc())
    )


def latest(
    kind: StudyKind,
    db: Session,
    *,
    note_id: int | None = None,
    group_id: int | None = None,
) -> BaseModel:
    row = _ordered_query(kind, db, note_id, group_id).first()
    if not row:
        owner = "note" if note_id is not None else "group"
        raise HTTPException(status_code=404, detail=f"No {kind.label} found for this {owner}")
    try:
        return kind.schema.model_validate(row.json_data)
    except ValueError:
        raise HTTPException(status_code=500, detail=f"Stored {kind.label} are invalid") from None


def history(
    kind: StudyKind,
    db: Session,
    *,
    note_id: int | None = None,
    group_id: int | None = None,
) -> list[StudySetMeta]:
    """Return every stored generation, newest first, skipping corrupt rows."""
    items: list[StudySetMeta] = []
    for row in _ordered_query(kind, db, note_id, group_id).all():
        try:
            payload = kind.schema.model_validate(row.json_data)
        except ValueError:
            continue
        items.append(
            kind.set_schema(
                id=row.id,
                note_id=row.note_id,
                group_id=row.group_id,
                created_at=row.created_at,
                **payload.model_dump(),
            )
        )
    return items
