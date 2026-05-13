from typing import List, Optional
from sqlalchemy.orm import Session
from app.repositories.base import BaseRepository
from app.models.command import CommandLog, CommandType, CommandStatus


class CommandRepository(BaseRepository[CommandLog]):
    def __init__(self, db: Session):
        super().__init__(CommandLog, db)

    def get_recent(self, limit: int = 50) -> List[CommandLog]:
        return (
            self.db.query(CommandLog)
            .order_by(CommandLog.created_at.desc())
            .limit(limit)
            .all()
        )

    def get_by_type(self, command_type: str) -> List[CommandLog]:
        return (
            self.db.query(CommandLog)
            .filter(CommandLog.command_type == command_type)
            .order_by(CommandLog.created_at.desc())
            .all()
        )

    def log_command(
        self,
        command_type: str,
        command_text: str,
        result: str = None,
        status: str = "success",
        executed_by: str = None,
        execution_time_ms: float = None,
    ) -> CommandLog:
        return self.create({
            "command_type": command_type,
            "command_text": command_text,
            "result": result,
            "status": status,
            "executed_by": executed_by,
            "execution_time_ms": execution_time_ms,
        })
