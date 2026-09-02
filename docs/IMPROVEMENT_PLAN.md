# Cognify Improvement Plan

Tracking document for the next round of work on Cognify. Items are grouped by
area and roughly ordered by priority. Check items off as they land.

## Backend

- [ ] Split `main.py` into routers (`notes`, `groups`, `study`) so each file has one job
- [ ] Replace deprecated `@app.on_event("startup")` with a `lifespan` handler
- [ ] Centralize configuration with `pydantic-settings` (already in requirements, unused)
- [ ] Add CORS middleware so the Vite dev server can talk to the API without the proxy
- [ ] Deduplicate the six near-identical `generate_*` endpoints behind one helper
- [ ] Use OpenAI JSON mode (`response_format`) instead of prompt-only JSON coercion
- [ ] Make the OpenAI model name configurable via env
- [ ] Retry once when the model returns malformed JSON
- [ ] Add `updated_at` to notes and bump it on edit
- [ ] Fix `FlashcardSetOut.note_id` being required (group sets have no note)
- [ ] Add history endpoints for quizzes and study plans (parity with flashcards)
- [ ] Add history endpoints for group study materials
- [ ] Add `?q=` search and `limit`/`offset` to `GET /api/notes`
- [ ] Add `PATCH /api/groups/{id}` for rename and membership changes
- [ ] Make `/api/health` actually check the database connection
- [ ] Add structured logging around AI calls
- [ ] Add a pytest suite (SQLite in-memory, mocked OpenAI)
- [ ] Add `ruff` config and clean up lint

## Frontend

- [ ] Extract an `api.js` client module (no more raw `fetch` in components)
- [ ] Break `App.jsx` (900+ lines) into components
- [ ] Extract hooks: `useTheme`, `useNotes`, `useGroups`, `useKeyboardShortcuts`
- [ ] Quiz: score summary once every question is revealed
- [ ] Flashcards: shuffle button
- [ ] Study plan: checkable tasks with progress persisted per note
- [ ] Character/word count on the note editor
- [ ] Debounce the search input
- [ ] Add an error boundary so a render crash doesn't blank the page
- [ ] Accessibility pass: aria labels, focus styles, keyboard access on cards
- [ ] Fix `<title>` (currently "frontend") and add a real favicon

## Tooling / Docs

- [ ] GitHub Actions CI: backend tests + frontend lint/build
- [ ] `.editorconfig`
- [ ] `Makefile` with common dev commands
- [ ] README: API reference, testing section, updated project structure
- [ ] `CONTRIBUTING.md`
