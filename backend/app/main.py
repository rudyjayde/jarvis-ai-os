import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import os

from app.core.config import settings
from app.core.logging_config import setup_logging, get_logger
from app.models.database import init_db, get_db, check_db_connection
from app.api.v1.router import api_router
from app.api.websocket.manager import manager

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    setup_logging()
    logger.info(f"Starting {settings.APP_NAME} v{settings.VERSION}")

    db_ok = check_db_connection()
    if not db_ok:
        logger.warning(
            "Cannot connect to PostgreSQL. Running in limited mode. "
            "Configure DATABASE_URL in backend/.env and restart."
        )
    else:
        try:
            init_db()
            db_gen = get_db()
            db = next(db_gen)
            try:
                from app.api.v1.endpoints.auth import create_default_admin
                await create_default_admin(db)
            finally:
                try:
                    next(db_gen)
                except StopIteration:
                    pass
        except Exception as e:
            logger.error(f"DB initialization error: {e}")

    logger.info(f"JARVIS online. API: http://{settings.HOST}:{settings.PORT}/docs")
    yield

    # Shutdown
    logger.info("JARVIS shutting down...")


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description="Just A Rather Very Intelligent System - Advanced AI Desktop Assistant",
    version=settings.VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes
app.include_router(api_router, prefix="/api/v1")


@app.get("/health")
async def health_check():
    db_ok = check_db_connection()
    return JSONResponse({
        "status": "online",
        "app": settings.APP_NAME,
        "version": settings.VERSION,
        "database": "connected" if db_ok else "disconnected",
        "owner": settings.OWNER_NAME,
        "assistant": settings.ASSISTANT_NAME,
    })


# Serve frontend build if it exists
frontend_dist = os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist")
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
