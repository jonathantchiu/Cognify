.PHONY: up down logs backend frontend test lint test-backend test-frontend lint-backend lint-frontend

up:            ## Build and start the full stack
	docker compose up --build

down:          ## Stop containers, keep data
	docker compose down

logs:          ## Tail container logs
	docker compose logs -f

backend:       ## Run the API locally with reload
	cd backend && uvicorn main:app --port 8001 --reload

frontend:      ## Run the Vite dev server
	cd frontend && npm run dev

test: test-backend test-frontend
lint: lint-backend lint-frontend

test-backend:
	cd backend && pytest -q

test-frontend:
	cd frontend && npm test

lint-backend:
	cd backend && ruff check .

lint-frontend:
	cd frontend && npm run lint

help:          ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-14s %s\n", $$1, $$2}'
