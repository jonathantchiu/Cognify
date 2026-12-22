# Cognify

An AI-powered study tool that converts student notes into flashcards, quizzes, and study plans using the OpenAI API. Organize notes into groups, generate interactive study materials, and track your learning.

## Screenshots

**Note spiral**: scroll, drag or use the arrow keys to turn through your notes. Each note keeps its own paper colour.

<p align="center">
  <img src="screenshots/notes_spiral.jpg" width="800" alt="Notes arranged on a 3D spiral with a detail card for the selected note">
</p>

<p align="center">
  <img src="screenshots/notes_spiral_dark.jpg" width="800" alt="Note spiral in dark mode">
</p>

**Grid view and grouping**: switch to a grid, select 2 or more notes and bundle them into a group.

<p align="center">
  <img src="screenshots/notes_grid.jpg" width="800" alt="Notes shown as coloured index cards in a grid">
</p>

<p align="center">
  <img src="screenshots/notes_grouping.jpg" width="800" alt="Selecting notes to create a group">
</p>

<p align="center">
  <img src="screenshots/groups.jpg" width="800" alt="Groups view">
</p>

**Writing and studying a note**

<p align="center">
  <img src="screenshots/note_creation.jpg" width="800" alt="Creating a new note">
</p>

<p align="center">
  <img src="screenshots/note_preview.jpg" width="800" alt="Note page with a coloured header and study tools">
</p>

<p align="center">
  <img src="screenshots/flashcard_practice.jpg" width="800" alt="Flashcard practice with a flipped card">
</p>

<p align="center">
  <img src="screenshots/quiz_practice.jpg" width="800" alt="Multiple-choice quiz">
</p>

<p align="center">
  <img src="screenshots/plan_practice.jpg" width="800" alt="7-day study plan with checked-off tasks">
</p>

## Tech Stack

- **Frontend** -- React (Vite), served via Nginx in production
- **Backend** -- FastAPI, SQLAlchemy ORM
- **Database** -- PostgreSQL 16
- **AI** -- OpenAI API (GPT)
- **Containerization** -- Docker & Docker Compose

## Getting Started

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- An [OpenAI API key](https://platform.openai.com/api-keys)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/Cognify.git
cd Cognify
```

### 2. Create a root `.env` file

Copy the example and fill in your OpenAI key:

```bash
cp .env.example .env
```

Then edit `.env` and set your key:

```
OPENAI_API_KEY=sk-proj-your-key-here
POSTGRES_USER=cognify
POSTGRES_PASSWORD=changeme
POSTGRES_DB=cognify
```

### 3. Start the app

```bash
docker compose up --build
```

### 4. Open in your browser

| Service | URL |
|---|---|
| Frontend | [http://localhost:3001](http://localhost:3001) |
| Backend API docs | [http://localhost:8001/docs](http://localhost:8001/docs) |
| Backend health check | [http://localhost:8001/api/health](http://localhost:8001/api/health) |

## Local Development (without Docker)

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
# source .venv/bin/activate   # macOS/Linux
pip install -r requirements.txt
uvicorn main:app --port 8001 --reload
```

Requires a running PostgreSQL instance and a `backend/.env` file with `DATABASE_URL` and `OPENAI_API_KEY`.
Optional settings: `OPENAI_MODEL` (default `gpt-4o-mini`), `OPENAI_TEMPERATURE`, `CORS_ORIGINS`, `LOG_LEVEL`.

#### Tests and lint

```bash
pip install -r requirements-dev.txt
pytest          # runs against in-memory SQLite, OpenAI is mocked
ruff check .
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:8001`.

```bash
npm run lint
npm test
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for conventions. `make help` lists shortcuts for all of the above.

## Features

- **Note spiral** -- Browse notes on a 3D spiral (scroll, drag, arrow keys, or the index rail), or switch to a grid view
- **Note colours** -- Pick one of 8 paper colours per note; used on cards, the note header and group previews (saved in the browser)
- **Notes** -- Create, edit, search, sort, and delete notes; word/character counter; edit history timestamps; unsaved-changes warning
- **Groups** -- Combine 2+ notes into a group and generate study material across all of them
- **Flashcards** -- AI-generated flashcard sets with a flip-card study view, shuffle, and keyboard navigation
- **Quizzes** -- Multiple-choice quizzes with per-question reveal, reveal-all, and a final score
- **Study Plans** -- 7-day plans with checkable tasks and a progress bar (progress persists per note/group)
- **Persistence** -- Every generation is stored; the latest is reloaded automatically and full history is available via the API
- **Light (cream) and dark themes**, keyboard shortcuts (`N` new note, `/` search, `E` edit, `Esc` back, `⌘/Ctrl+Enter` save, `↑`/`↓` turn the spiral, `←`/`→`/`Space` in flashcards, `S` shuffle)
- **Accessible** -- Real buttons and form controls, visible focus styles, keyboard-operable tabs and spiral, reduced-motion support

## API

Interactive docs are served at `/docs` (Swagger) and `/redoc`. Summary:

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/health` | Liveness + DB check |
| `GET` | `/api/notes?q=&limit=&offset=` | List notes (search title/content) |
| `POST` | `/api/notes` | Create note |
| `GET` `PUT` `DELETE` | `/api/notes/{id}` | Read / update / delete note |
| `GET` `POST` | `/api/groups` | List / create group (`name`, `note_ids` ≥ 2) |
| `GET` `PATCH` `DELETE` | `/api/groups/{id}` | Read / rename or re-member / delete group |
| `POST` | `/api/{notes\|groups}/{id}/{kind}` | Generate study material |
| `GET` | `/api/{notes\|groups}/{id}/{kind}/latest` | Most recent generation |
| `GET` | `/api/{notes\|groups}/{id}/{kind}/history` | All generations, newest first |

`{kind}` is one of `flashcards`, `quiz`, `study-plan`. Generation endpoints return `502` when the model output fails validation (after one retry) and `400` for an empty group.

## Project Structure

```
Cognify/
├── backend/
│   ├── main.py            # App factory, middleware, health check
│   ├── config.py          # Settings (env / .env)
│   ├── routers/           # notes, groups, study endpoints
│   ├── services/study.py  # Generate / persist / fetch study material
│   ├── openai_client.py   # OpenAI API integration
│   ├── models.py          # SQLAlchemy models
│   ├── schemas.py         # Pydantic schemas
│   ├── database.py        # DB engine and session
│   ├── migrations.py      # Idempotent startup schema patches
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # View routing + data loading
│   │   ├── api.js         # Backend client
│   │   ├── components/    # TopNav, NotesList, NoteSpiral, NoteDetail, study/ (Flashcards, Quiz, Plan)
│   │   ├── hooks/         # useTheme, useKeydown, useLocalStorage, useUnsavedWarning
│   │   ├── lib/           # Pure helpers incl. note colour themes (unit-tested with vitest)
│   │   ├── App.css        # Styles
│   │   └── main.jsx       # Entry point
│   ├── Dockerfile
│   ├── nginx.conf         # Production Nginx config
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## Stopping the App

```bash
docker compose down       # stop containers (data persists)
docker compose down -v    # stop containers and delete database volume
```
