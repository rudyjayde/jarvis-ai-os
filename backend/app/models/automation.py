from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, JSON, Enum as SAEnum
from sqlalchemy.sql import func
import enum
from app.models.database import Base


class TriggerType(str, enum.Enum):
    SCHEDULE = "schedule"
    KEYWORD = "keyword"
    EVENT = "event"
    MANUAL = "manual"


class Automation(Base):
    __tablename__ = "automations"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    trigger_type = Column(SAEnum(TriggerType), nullable=False)
    trigger_value = Column(String(200), nullable=True)
    actions = Column(JSON, nullable=False, default=list)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_run = Column(DateTime(timezone=True), nullable=True)
    run_count = Column(Integer, default=0)
