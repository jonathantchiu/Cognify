# Contributing

## Setup

```bash
# backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt

# frontend
cd frontend
npm install
```

Or run everything in Docker with `make up`.

## Before opening a PR

```bash
make lint   # ruff + eslint
make test   # pytest + vitest
```

CI runs the same commands plus a `docker compose build`.

## Conventions

- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/):
  `feat(backend): ...`, `fix(frontend): ...`, `refactor:`, `test:`, `docs:`, `chore:`, `ci:`, `build:`.
- Backend: one router per resource under `backend/routers/`, business logic under `backend/services/`.
  Schema changes need an idempotent patch in `backend/migrations.py`.
- Frontend: components under `src/components/`, pure helpers under `src/lib/` (unit-tested), hooks under `src/hooks/`.
  All network calls go through `src/api.js`.
- Keep OpenAI prompts in `backend/openai_client.py`; the response must validate against a schema in `backend/schemas.py`.
