import asyncio
from enum import Enum
from typing import Callable, Dict, List, Any
from app.core.logging_config import get_logger

logger = get_logger(__name__)


class JarvisEventTypes(str, Enum):
    SYSTEM_UPDATE = "system_update"
    AI_RESPONSE = "ai_response"
    COMMAND_EXECUTED = "command_executed"
    VOICE_DETECTED = "voice_detected"
    ALERT = "alert"
    NOTIFICATION = "notification"
    CONNECTION = "connection"
    AUTOMATION_TRIGGERED = "automation_triggered"


class EventBus:
    def __init__(self):
        self._subscribers: Dict[str, List[Callable]] = {}

    def subscribe(self, event_type: str, handler: Callable) -> None:
        if event_type not in self._subscribers:
            self._subscribers[event_type] = []
        self._subscribers[event_type].append(handler)
        logger.debug(f"Subscribed to event: {event_type}")

    def unsubscribe(self, event_type: str, handler: Callable) -> None:
        if event_type in self._subscribers:
            self._subscribers[event_type] = [
                h for h in self._subscribers[event_type] if h != handler
            ]

    async def publish(self, event_type: str, data: Any = None) -> None:
        handlers = self._subscribers.get(event_type, [])
        for handler in handlers:
            try:
                if asyncio.iscoroutinefunction(handler):
                    await handler(data)
                else:
                    handler(data)
            except Exception as e:
                logger.error(f"Error in event handler for {event_type}: {e}")

    def clear(self) -> None:
        self._subscribers.clear()


event_bus = EventBus()
