# Cognify Improvement Plan

Tracking document for the next round of work on Cognify. Items are grouped by
area and roughly ordered by priority. Check items off as they land.

## Backend

- [x] Split `main.py` into routers (`notes`, `groups`, `study`) so each file has one job
- [x] Replace deprecated `@app.on_event("startup")` with a `lifespan` handler
- [x] Centralize configuration with `pydantic-settings` (already in requirements, unused)
- [x] Add CORS middleware so the Vite dev server can talk to the API without the proxy
- [x] Deduplicate the six near-identical `generate_*` endpoints behind one helper
- [x] Use OpenAI JSON mode (`response_format`) instead of prompt-only JSON coercion
- [x] Make the OpenAI model name configurable via env
- [x] Retry once when the model returns malformed JSON
- [x] Add `updated_at` to notes and bump it on edit
- [x] Fix `FlashcardSetOut.note_id` being required (group sets have no note)
- [x] Add history endpoints for quizzes and study plans (parity with flashcards)
- [x] Add history endpoints for group study materials
- [x] Add `?q=` search and `limit`/`offset` to `GET /api/notes`
- [x] Add `PATCH /api/groups/{id}` for rename and membership changes
- [x] Make `/api/health` actually check the database connection
- [x] Add structured logging around AI calls
- [x] Add a pytest suite (SQLite in-memory, mocked OpenAI)
- [x] Add `ruff` config and clean up lint

## Frontend

- [x] Extract an `api.js` client module (no more raw `fetch` in components)
- [x] Break `App.jsx` (900+ lines) into components (now ~220 lines)
- [x] Extract hooks: `useTheme`, `useNotes`, `useGroups`, `useKeyboardShortcuts`
- [x] Quiz: score summary once every question is revealed
- [x] Flashcards: shuffle button
- [x] Study plan: checkable tasks with progress persisted per note
- [x] Character/word count on the note editor
- [x] Debounce the search input
- [x] Add an error boundary so a render crash doesn't blank the page
- [x] Accessibility pass: aria labels, focus styles, keyboard access on cards
- [x] Fix `<title>` (currently "frontend") and add a real favicon

## Tooling / Docs

- [x] GitHub Actions CI: backend tests + frontend lint/build
- [x] `.editorconfig`
- [x] `Makefile` with common dev commands
- [x] README: API reference, testing section, updated project structure
- [x] `CONTRIBUTING.md`

## Next

- [ ] Alembic instead of hand-rolled startup patches
- [ ] Server-side search once note counts make client filtering slow
- [ ] Spaced-repetition scheduling for flashcards
- [ ] Export flashcards/quizzes as CSV / Anki
- [ ] Markdown rendering for note content
