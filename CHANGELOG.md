# Changelog

## 0.2.0

### Backend
- Routers per resource (`notes`, `groups`, `study`) and a shared study service; `main.py` is now app wiring only
- Settings via `pydantic-settings`; configurable model, temperature, CORS origins and log level
- OpenAI JSON mode with one retry on malformed output; timing and token usage logged per call
- History endpoints for quizzes and study plans, on both notes and groups
- `GET /api/notes` supports `q`, `limit`, `offset`
- `PATCH /api/groups/{id}` for rename and membership changes
- `updated_at` on notes; trimmed and length-capped note fields
- DB-backed health check, lifespan startup, idempotent migrations module
- pytest suite (SQLite in-memory, mocked OpenAI) and ruff

### Frontend
- `App.jsx` split into components, hooks and pure `lib/` helpers with vitest coverage
- Single `api.js` client
- Quiz score summary, reveal-all and retry
- Flashcard shuffle (`S`)
- Checkable study-plan tasks with persisted progress
- Word/character counter, relative "edited" timestamps, debounced search
- Error boundary, skip link, focus-visible styles, tab roles, reduced-motion support

### Tooling
- GitHub Actions CI (ruff, pytest, eslint, vitest, build, docker compose build)
- Makefile, `.editorconfig`, CONTRIBUTING.md
- Non-root backend image with healthcheck; Postgres credentials read from `.env`
