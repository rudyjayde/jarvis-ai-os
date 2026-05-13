from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List
import secrets


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # App
    APP_NAME: str = "JARVIS"
    VERSION: str = "2.0.0"
    DEBUG: bool = False

    # Owner / Assistant identity
    OWNER_NAME: str = "Tony Stark"
    ASSISTANT_NAME: str = "JARVIS"
    LANGUAGE: str = "en-US"
    VOICE_ID: str = "en-US-GuyNeural"

    # Security
    SECRET_KEY: str = secrets.token_urlsafe(32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # Admin
    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD: str = "jarvis2024"

    # PostgreSQL (primary database)
    DATABASE_URL: str = "postgresql://jarvis:jarvis2024@localhost:5432/jarvis_db"

    # AI Providers
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    DEFAULT_AI_PROVIDER: str = "anthropic"
    DEFAULT_AI_MODEL: str = "claude-3-5-sonnet-20241022"

    # Ollama (local)
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_DEFAULT_MODEL: str = "llama2"

    # Weather
    WEATHER_API_KEY: str = ""
    DEFAULT_CITY: str = "New York"

    # CORS
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000,http://localhost:8080"

    # Logging
    LOG_LEVEL: str = "INFO"
    LOG_FILE: str = "logs/jarvis.log"

    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def is_postgres(self) -> bool:
        return "postgresql" in self.DATABASE_URL


settings = Settings()
