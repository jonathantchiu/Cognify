from datetime import datetime

from pydantic import BaseModel, Field


class NoteCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1)


class NoteUpdate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    content: str = Field(..., min_length=1)


class NoteOut(BaseModel):
    id: int
    title: str
    content: str
    created_at: datetime
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class Flashcard(BaseModel):
    question: str
    answer: str


class FlashcardsOut(BaseModel):
    flashcards: list[Flashcard]


class StudySetMeta(BaseModel):
    """Identity of one stored generation. Exactly one of note_id/group_id is set."""

    id: int
    note_id: int | None = None
    group_id: int | None = None
    created_at: datetime


class FlashcardSetOut(StudySetMeta):
    flashcards: list[Flashcard]


class QuizQuestion(BaseModel):
    question: str
    choices: list[str]
    answer: str


class QuizOut(BaseModel):
    quiz: list[QuizQuestion]


class StudyDay(BaseModel):
    day: int
    focus: str
    tasks: list[str]


class StudyPlanOut(BaseModel):
    plan: list[StudyDay]


class QuizSetOut(StudySetMeta):
    quiz: list[QuizQuestion]


class StudyPlanSetOut(StudySetMeta):
    plan: list[StudyDay]


class GroupCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    note_ids: list[int] = Field(..., min_length=2)


class GroupUpdate(BaseModel):
    """Partial update; omitted fields are left unchanged."""

    name: str | None = Field(None, min_length=1, max_length=255)
    note_ids: list[int] | None = Field(None, min_length=2)


class GroupOut(BaseModel):
    id: int
    name: str
    created_at: datetime
    notes: list[NoteOut]

    model_config = {"from_attributes": True}
