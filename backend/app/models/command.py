from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Enum as SAEnum
from sqlalchemy.sql import func
import enum
from app.models.database import Base


class CommandType(str, enum.Enum):
    SYSTEM = "system"
    FILE = "file"
    PROCESS = "process"
    MEDIA = "media"
    AUTOMATION = "automation"
    SHELL = "shell"
    APP = "app"


class CommandStatus(str, enum.Enum):
    SUCCESS = "success"
    FAILED = "failed"
    PENDING = "pending"
    BLOCKED = "blocked"


class CommandLog(Base):
    __tablename__ = "command_logs"

    id = Column(Integer, primary_key=True, index=True)
    command_type = Column(SAEnum(CommandType), nullable=False)
    command_text = Column(Text, nullable=False)
    result = Column(Text, nullable=True)
    status = Column(SAEnum(CommandStatus), default=CommandStatus.PENDING)
    executed_by = Column(String(50), nullable=True)
    execution_time_ms = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
