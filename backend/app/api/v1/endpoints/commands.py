import time
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_admin
from app.models.database import get_db
from app.repositories.command_repo import CommandRepository
from app.services.command_service import command_service
from app.schemas.command import CommandRequest, CommandResponse

router = APIRouter()


@router.post("/execute", response_model=CommandResponse)
async def execute_command(
    request: CommandRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    result = await command_service.execute(
        command_type=request.command_type,
        command=request.command,
        args=request.args,
        user_role=current_user.get("role", "user"),
    )

    repo = CommandRepository(db)
    repo.log_command(
        command_type=request.command_type,
        command_text=request.command,
        result=str(result.get("result", "")),
        status=result.get("status", "success"),
        executed_by=current_user.get("username"),
        execution_time_ms=result.get("execution_time_ms"),
    )

    return CommandResponse(
        result=result["result"],
        status=result["status"],
        execution_time_ms=result.get("execution_time_ms", 0),
        command_type=request.command_type,
        command=request.command,
    )


@router.get("/history")
async def get_command_history(
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    repo = CommandRepository(db)
    return repo.get_recent(limit)


@router.get("/apps")
async def get_installed_apps(current_user: dict = Depends(get_current_user)):
    return await command_service.get_installed_apps()


@router.post("/media/{action}")
async def control_media(action: str, current_user: dict = Depends(get_current_user)):
    valid_actions = ["play_pause", "next", "prev", "volume_up", "volume_down", "mute"]
    if action not in valid_actions:
        raise HTTPException(status_code=400, detail=f"Invalid media action: {action}")
    result = await command_service.control_media(action)
    return result


@router.post("/volume")
async def set_volume(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    level = body.get("level", 50)
    return await command_service.set_volume(int(level))


@router.post("/open")
async def open_resource(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    resource_type = body.get("type", "app")
    target = body.get("target", "")
    if not target:
        raise HTTPException(status_code=400, detail="Target is required")

    if resource_type == "url":
        return await command_service.open_url(target)
    else:
        return await command_service.open_application(target, body.get("path"))


@router.post("/shell")
async def run_shell(
    body: dict,
    current_user: dict = Depends(require_admin),
):
    command = body.get("command", "")
    if not command:
        raise HTTPException(status_code=400, detail="Command is required")
    return await command_service.run_shell(command, user_role="admin")
