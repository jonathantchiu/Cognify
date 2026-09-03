"""Lightweight, idempotent schema patches applied at startup.

Cognify uses ``Base.metadata.create_all`` for fresh databases. The functions
here cover columns added after the initial schema so existing volumes keep
working without a full migration tool.
"""

from sqlalchemy import inspect, text
from sqlalchemy.engine import Engine


def add_group_id_columns(engine: Engine) -> None:
    """Add group_id column to study tables if missing (no-op once applied)."""
    inspector = inspect(engine)
    tables = ["flashcard_sets", "quiz_sets", "study_plans"]
    with engine.begin() as conn:
        for table in tables:
            if not inspector.has_table(table):
                continue
            columns = [c["name"] for c in inspector.get_columns(table)]
            if "group_id" not in columns:
                conn.execute(text(
                    f"ALTER TABLE {table} ADD COLUMN group_id INTEGER "
                    f"REFERENCES note_groups(id) ON DELETE CASCADE"
                ))
            if "note_id" in columns:
                conn.execute(text(
                    f"ALTER TABLE {table} ALTER COLUMN note_id DROP NOT NULL"
                ))


def run_all(engine: Engine) -> None:
    add_group_id_columns(engine)
