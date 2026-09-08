import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

import migrations
from config import get_settings
from database import Base, engine, get_db
from logging_config import configure_logging
from routers import groups, notes, study

configure_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    migrations.run_all(engine)
    logger.info("Cognify API ready (model=%s)", get_settings().openai_model)
    yield


app = FastAPI(title="Cognify API", version="0.2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(notes.router)
app.include_router(groups.router)
app.include_router(study.router)


@app.get("/api/health", tags=["meta"])
def health(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(status_code=503, detail="Database unavailable") from None
    return {"ok": True}
