import asyncio
from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from app.core.security import get_current_user, require_admin
from app.models.database import get_db
from app.services.system_service import system_service
from app.api.websocket.manager import manager

router = APIRouter()


@router.get("/stats")
async def get_system_stats(current_user: dict = Depends(get_current_user)):
    return await system_service.get_stats()


@router.get("/processes")
async def get_processes(
    limit: int = 20,
    current_user: dict = Depends(get_current_user),
):
    return await system_service.get_processes(limit)


@router.delete("/processes/{pid}")
async def kill_process(pid: int, current_user: dict = Depends(require_admin)):
    success = await system_service.kill_process(pid)
    if not success:
        raise HTTPException(status_code=404, detail=f"Process {pid} not found or access denied")
    return {"message": f"Process {pid} terminated"}


@router.get("/screenshot")
async def take_screenshot(current_user: dict = Depends(get_current_user)):
    try:
        image_data = await system_service.take_screenshot()
        return {"image": image_data, "format": "png", "encoding": "base64"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/power/{action}")
async def power_action(action: str, current_user: dict = Depends(require_admin)):
    valid_actions = ["shutdown", "restart", "sleep", "lock"]
    if action not in valid_actions:
        raise HTTPException(status_code=400, detail=f"Invalid action. Must be one of: {valid_actions}")

    action_map = {
        "shutdown": system_service.system_shutdown,
        "restart": system_service.system_restart,
        "sleep": system_service.system_sleep,
        "lock": system_service.lock_screen,
    }
    success = await action_map[action]()
    return {"action": action, "success": success}


@router.get("/weather")
async def get_weather(
    city: str = None,
    current_user: dict = Depends(get_current_user),
):
    from app.core.config import settings
    city = city or settings.DEFAULT_CITY
    return await system_service.get_weather(city)


@router.websocket("/ws/system")
async def websocket_system_stats(websocket: WebSocket):
    client_id = f"system_{id(websocket)}"
    await manager.connect(websocket, client_id)
    try:
        while True:
            stats = await system_service.get_stats()
            await manager.send_personal({"type": "system_stats", "data": stats}, client_id)
            await asyncio.sleep(2)
    except WebSocketDisconnect:
        manager.disconnect(client_id)
    except Exception as e:
        manager.disconnect(client_id)
