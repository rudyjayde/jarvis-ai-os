from sqlalchemy import create_engine, event, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from app.core.logging_config import get_logger
import os

logger = get_logger(__name__)

# PostgreSQL engine with connection pooling for production
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,        # Verify connections before use
    pool_size=10,              # Connection pool size
    max_overflow=20,           # Extra connections beyond pool_size
    pool_recycle=3600,         # Recycle connections every hour
    echo=settings.DEBUG,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    from app.models import user, conversation, command, automation  # noqa: F401
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables initialized successfully")
    except Exception as e:
        logger.error(f"Database initialization failed: {e}")
        raise


def check_db_connection() -> bool:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception as e:
        logger.error(f"Database connection check failed: {e}")
        return False
