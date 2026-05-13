import json
from typing import Dict, List, Optional
from fastapi import WebSocket
from app.core.logging_config import get_logger

logger = get_logger(__name__)


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, websocket: WebSocket, client_id: str) -> None:
        await websocket.accept()
        self.active_connections[client_id] = websocket
        logger.info(f"WebSocket client connected: {client_id} (total: {len(self.active_connections)})")

    def disconnect(self, client_id: str) -> None:
        if client_id in self.active_connections:
            del self.active_connections[client_id]
            logger.info(f"WebSocket client disconnected: {client_id}")

    async def send_personal(self, message: dict, client_id: str) -> None:
        ws = self.active_connections.get(client_id)
        if ws:
            try:
                await ws.send_json(message)
            except Exception as e:
                logger.warning(f"Failed to send to {client_id}: {e}")
                self.disconnect(client_id)

    async def broadcast(self, message: dict) -> None:
        disconnected = []
        for client_id, ws in list(self.active_connections.items()):
            try:
                await ws.send_json(message)
            except Exception:
                disconnected.append(client_id)
        for cid in disconnected:
            self.disconnect(cid)

    async def broadcast_system_stats(self, stats: dict) -> None:
        await self.broadcast({"type": "system_stats", "data": stats})

    async def broadcast_notification(self, title: str, message: str, level: str = "info") -> None:
        await self.broadcast({
            "type": "notification",
            "data": {"title": title, "message": message, "level": level},
        })

    def get_connected_clients(self) -> List[str]:
        return list(self.active_connections.keys())

    @property
    def connection_count(self) -> int:
        return len(self.active_connections)


manager = ConnectionManager()
