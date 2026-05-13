from typing import List, Optional
from sqlalchemy.orm import Session
from app.repositories.conversation_repo import ConversationRepository, MessageRepository
from app.core.logging_config import get_logger

logger = get_logger(__name__)


class MemoryService:
    def __init__(self, db: Session):
        self.db = db
        self.conv_repo = ConversationRepository(db)
        self.msg_repo = MessageRepository(db)

    def get_context(self, session_id: str, max_messages: int = 20) -> List[dict]:
        return self.msg_repo.get_recent_messages(session_id, limit=max_messages)

    def save_message(
        self,
        session_id: str,
        role: str,
        content: str,
        model_used: str = None,
        tokens_used: int = None,
    ) -> None:
        self.msg_repo.add_message(session_id, role, content, model_used, tokens_used)

    def clear_session(self, session_id: str) -> bool:
        conv = self.conv_repo.get_by_session_id(session_id)
        if conv:
            self.conv_repo.delete(conv.id)
            return True
        return False

    def get_all_sessions(self) -> List[dict]:
        return self.conv_repo.list_sessions()

    def get_session_messages(self, session_id: str) -> List:
        return self.msg_repo.get_by_session(session_id)
