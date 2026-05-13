from fastapi import APIRouter
from app.api.v1.endpoints import auth, system, ai, commands, automation, files

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(system.router, prefix="/system", tags=["System"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI"])
api_router.include_router(commands.router, prefix="/commands", tags=["Commands"])
api_router.include_router(automation.router, prefix="/automations", tags=["Automation"])
api_router.include_router(files.router, prefix="/files", tags=["Files"])
