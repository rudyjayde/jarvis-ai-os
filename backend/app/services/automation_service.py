from datetime import datetime
from typing import List, Dict, Any, Optional

from sqlalchemy.orm import Session

from app.core.logging_config import get_logger
from app.models.automation import Automation, TriggerType
from app.repositories.base import BaseRepository

logger = get_logger(__name__)

_scheduler = None


def get_scheduler():
    global _scheduler
    if _scheduler is None:
        from apscheduler.schedulers.asyncio import AsyncIOScheduler
        _scheduler = AsyncIOScheduler()
        _scheduler.start()
    return _scheduler


class AutomationRepository(BaseRepository[Automation]):
    def __init__(self, db: Session):
        super().__init__(Automation, db)

    def get_active(self) -> List[Automation]:
        return self.db.query(Automation).filter(Automation.is_active == True).all()

    def get_by_name(self, name: str) -> Optional[Automation]:
        return self.db.query(Automation).filter(Automation.name == name).first()


class AutomationService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = AutomationRepository(db)

    def create_automation(
        self,
        name: str,
        description: Optional[str],
        trigger_type: str,
        trigger_value: Optional[str],
        actions: List[Dict],
    ) -> Dict:
        existing = self.repo.get_by_name(name)
        if existing:
            return {"error": f"Automation '{name}' already exists", "success": False}

        automation = self.repo.create({
            "name": name,
            "description": description,
            "trigger_type": trigger_type,
            "trigger_value": trigger_value,
            "actions": actions,
            "is_active": True,
        })

        if trigger_type == TriggerType.SCHEDULE and trigger_value:
            self._schedule_automation(automation.id, trigger_value)

        return {"id": automation.id, "name": automation.name, "success": True}

    def _schedule_automation(self, automation_id: int, cron_expr: str) -> None:
        try:
            scheduler = get_scheduler()
            parts = cron_expr.split()
            if len(parts) == 5:
                minute, hour, day, month, day_of_week = parts
                scheduler.add_job(
                    self._run_automation_by_id,
                    "cron",
                    args=[automation_id],
                    minute=minute,
                    hour=hour,
                    day=day,
                    month=month,
                    day_of_week=day_of_week,
                    id=f"automation_{automation_id}",
                    replace_existing=True,
                )
                logger.info(f"Scheduled automation {automation_id}: {cron_expr}")
        except Exception as e:
            logger.error(f"Failed to schedule automation {automation_id}: {e}")

    async def _run_automation_by_id(self, automation_id: int) -> None:
        automation = self.repo.get(automation_id)
        if automation and automation.is_active:
            await self.execute_automation(automation_id)

    async def execute_automation(self, automation_id: int) -> Dict:
        automation = self.repo.get(automation_id)
        if not automation:
            return {"error": "Automation not found", "success": False}

        results = []
        for action in (automation.actions or []):
            try:
                result = await self._execute_action(action)
                results.append({"action": action, "result": result, "status": "success"})
            except Exception as e:
                results.append({"action": action, "error": str(e), "status": "failed"})

        self.repo.update(automation_id, {
            "last_run": datetime.utcnow(),
            "run_count": (automation.run_count or 0) + 1,
        })
        return {"automation_id": automation_id, "results": results, "success": True}

    async def _execute_action(self, action: Dict) -> Any:
        from app.services.command_service import command_service
        action_type = action.get("type")
        if action_type == "shell":
            return await command_service.run_shell(action.get("command", ""), user_role="admin")
        elif action_type == "app":
            return await command_service.open_application(action.get("app", ""))
        elif action_type == "media":
            return await command_service.control_media(action.get("action", "play_pause"))
        elif action_type == "notify":
            logger.info(f"Automation notification: {action.get('message', '')}")
            return {"output": "Notification sent", "success": True}
        return {"output": f"Unknown action type: {action_type}", "success": False}

    def list_automations(self) -> List[Dict]:
        automations = self.repo.get_all()
        return [
            {
                "id": a.id,
                "name": a.name,
                "description": a.description,
                "trigger_type": a.trigger_type,
                "trigger_value": a.trigger_value,
                "actions": a.actions,
                "is_active": a.is_active,
                "created_at": a.created_at,
                "last_run": a.last_run,
                "run_count": a.run_count,
            }
            for a in automations
        ]

    def toggle_automation(self, automation_id: int, is_active: bool) -> Dict:
        automation = self.repo.update(automation_id, {"is_active": is_active})
        if automation:
            return {"id": automation_id, "is_active": is_active, "success": True}
        return {"error": "Automation not found", "success": False}

    def delete_automation(self, automation_id: int) -> bool:
        return self.repo.delete(automation_id)
