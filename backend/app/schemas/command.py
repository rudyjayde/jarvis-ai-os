from pydantic import BaseModel
from typing import Optional, Any, Dict
from datetime import datetime


class CommandRequest(BaseModel):
    command_type: str
    command: str
    args: Optional[Dict[str, Any]] = {}
    require_confirmation: bool = False


class CommandResponse(BaseModel):
    result: Any
    status: str
    execution_time_ms: float
    command_type: str
    command: str
    timestamp: datetime = None

    def __init__(self, **data):
        if data.get("timestamp") is None:
            data["timestamp"] = datetime.utcnow()
        super().__init__(**data)


class CommandHistoryItem(BaseModel):
    id: int
    command_type: str
    command_text: str
    result: Optional[str]
    status: str
    executed_by: Optional[str]
    execution_time_ms: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True


class AutomationCreate(BaseModel):
    name: str
    description: Optional[str] = None
    trigger_type: str
    trigger_value: Optional[str] = None
    actions: list


class AutomationResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    trigger_type: str
    trigger_value: Optional[str]
    actions: list
    is_active: bool
    created_at: datetime
    last_run: Optional[datetime]
    run_count: int

    class Config:
        from_attributes = True
