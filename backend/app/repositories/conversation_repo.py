from typing import List, Optional
from sqlalchemy.orm import Session
from app.repositories.base import BaseRepository
from app.models.conversation import Conversation, Message


class ConversationRepository(BaseRepository[Conversation]):
    def __init__(self, db: Session):
        super().__init__(Conversation, db)

    def get_by_session_id(self, session_id: str) -> Optional[Conversation]:
        return self.db.query(Conversation).filter(Conversation.session_id == session_id).first()

    def get_or_create_session(self, session_id: str) -> Conversation:
        conv = self.get_by_session_id(session_id)
        if not conv:
            conv = self.create({"session_id": session_id})
        return conv

    def list_sessions(self) -> List[dict]:
        conversations = self.db.query(Conversation).order_by(Conversation.updated_at.desc()).all()
        result = []
        for conv in conversations:
            count = self.db.query(Message).filter(Message.conversation_id == conv.id).count()
            result.append({
                "session_id": conv.session_id,
                "title": conv.title,
                "message_count": count,
                "created_at": conv.created_at,
                "updated_at": conv.updated_at,
            })
        return result


class MessageRepository(BaseRepository[Message]):
    def __init__(self, db: Session):
        super().__init__(Message, db)

    def get_by_session(self, session_id: str, limit: int = 50) -> List[Message]:
        conv = self.db.query(Conversation).filter(Conversation.session_id == session_id).first()
        if not conv:
            return []
        return (
            self.db.query(Message)
            .filter(Message.conversation_id == conv.id)
            .order_by(Message.created_at.asc())
            .limit(limit)
            .all()
        )

    def get_recent_messages(self, session_id: str, limit: int = 20) -> List[dict]:
        messages = self.get_by_session(session_id, limit)
        return [{"role": m.role, "content": m.content} for m in messages]

    def add_message(
        self, session_id: str, role: str, content: str, model_used: str = None, tokens_used: int = None
    ) -> Message:
        conv_repo = ConversationRepository(self.db)
        conv = conv_repo.get_or_create_session(session_id)
        return self.create({
            "conversation_id": conv.id,
            "role": role,
            "content": content,
            "model_used": model_used,
            "tokens_used": tokens_used,
        })
