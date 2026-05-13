from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.models.database import get_db
from app.services.automation_service import AutomationService
from app.schemas.command import AutomationCreate, AutomationResponse

router = APIRouter()


@router.get("/", response_model=list)
async def list_automations(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    svc = AutomationService(db)
    return svc.list_automations()


@router.post("/")
async def create_automation(
    body: AutomationCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    svc = AutomationService(db)
    return svc.create_automation(
        name=body.name,
        description=body.description,
        trigger_type=body.trigger_type,
        trigger_value=body.trigger_value,
        actions=body.actions,
    )


@router.post("/{automation_id}/run")
async def run_automation(
    automation_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    svc = AutomationService(db)
    return await svc.execute_automation(automation_id)


@router.patch("/{automation_id}/toggle")
async def toggle_automation(
    automation_id: int,
    body: dict,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    svc = AutomationService(db)
    return svc.toggle_automation(automation_id, body.get("is_active", True))


@router.delete("/{automation_id}")
async def delete_automation(
    automation_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    svc = AutomationService(db)
    success = svc.delete_automation(automation_id)
    if not success:
        raise HTTPException(status_code=404, detail="Automation not found")
    return {"deleted": True, "id": automation_id}
