import uuid
import base64
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, WebSocket, WebSocketDisconnect
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_current_user
from app.models.database import get_db
from app.services.ai_service import ai_service
from app.services.memory_service import MemoryService
from app.services.voice_service import voice_service
from app.services.system_service import system_service
from app.schemas.ai import ChatRequest, ChatResponse
from app.api.websocket.manager import manager

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    mem = MemoryService(db)
    session_id = request.session_id or str(uuid.uuid4())
    context = mem.get_context(session_id, max_messages=20)

    result = await ai_service.chat(
        message=request.message,
        session_id=session_id,
        provider=request.provider,
        model=request.model,
        context=context,
        system_prompt=request.system_prompt,
    )

    mem.save_message(session_id, "user", request.message)
    mem.save_message(session_id, "assistant", result["response"], result["model"], result.get("tokens_used"))

    return ChatResponse(
        response=result["response"],
        model=result["model"],
        provider=result["provider"],
        tokens_used=result.get("tokens_used"),
        session_id=session_id,
    )


@router.get("/sessions")
async def get_sessions(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    mem = MemoryService(db)
    return mem.get_all_sessions()


@router.get("/sessions/{session_id}/history")
async def get_session_history(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    mem = MemoryService(db)
    messages = mem.get_session_messages(session_id)
    return [
        {
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "model_used": m.model_used,
            "tokens_used": m.tokens_used,
            "created_at": m.created_at,
        }
        for m in messages
    ]


@router.delete("/sessions/{session_id}")
async def clear_session(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    mem = MemoryService(db)
    success = mem.clear_session(session_id)
    return {"session_id": session_id, "cleared": success}


@router.get("/models")
async def get_models(current_user: dict = Depends(get_current_user)):
    return ai_service.get_available_models()


@router.post("/voice/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    audio_data = await file.read()
    text = await voice_service.transcribe(audio_data)
    wake_word_detected = voice_service.detect_wake_word(text)
    return {"text": text, "wake_word_detected": wake_word_detected}


@router.post("/voice/synthesize")
async def synthesize_speech(
    request: dict,
    current_user: dict = Depends(get_current_user),
):
    text = request.get("text", "")
    voice_id = request.get("voice_id")
    if not text:
        raise HTTPException(status_code=400, detail="Text is required")
    audio_data = await voice_service.synthesize(text, voice_id)
    return Response(content=audio_data, media_type="audio/mpeg")


@router.get("/greet")
async def greet(
    voice_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
):
    """Generate a personalized spoken greeting with system context."""
    now = datetime.now()
    hour = now.hour
    if hour < 12:
        time_of_day = "morning"
    elif hour < 18:
        time_of_day = "afternoon"
    else:
        time_of_day = "evening"

    # Collect system context
    try:
        stats = await system_service.get_stats()
        cpu = stats.get("cpu_percent", 0)
        ram = stats.get("ram", {}).get("percent", 0)
        battery = stats.get("battery")
        battery_info = ""
        if battery:
            plug = "plugged in" if battery.get("power_plugged") else "on battery"
            battery_info = f"Battery is at {battery.get('percent', 0):.0f}%, {plug}."
    except Exception:
        cpu, ram, battery_info = 0, 0, ""

    # Weather context
    weather_info = ""
    try:
        w = await system_service.get_weather(settings.DEFAULT_CITY)
        if w and "error" not in w:
            weather_info = (
                f"Weather in {w.get('city', '')}: "
                f"{w.get('description', '')}, {w.get('temperature', '')}°C."
            )
    except Exception:
        pass

    owner = settings.OWNER_NAME
    assistant = settings.ASSISTANT_NAME
    date_str = now.strftime("%A, %B %d")

    # Check if any AI provider is configured
    has_ai = bool(
        settings.ANTHROPIC_API_KEY or settings.OPENAI_API_KEY or settings.GEMINI_API_KEY
    )

    if has_ai:
        prompt = (
            f"Generate a brief, natural spoken greeting. "
            f"Today is {date_str}, {now.strftime('%H:%M')}. Good {time_of_day}. "
            f"System status: CPU at {cpu:.0f}%, RAM at {ram:.0f}%. "
            f"{battery_info} {weather_info} "
            f"Greet {owner} as Sir or by name. Mention the date and time naturally. "
            f"Mention 2-3 things you are ready to help with today (examples: control the PC, search the web, "
            f"run automations, answer questions, manage files). Keep it under 4 sentences. "
            f"Speak as {assistant}, confident and concise, Iron Man style. No bullet points, just fluid speech."
        )

        result = await ai_service.chat(
            message=prompt,
            provider=settings.DEFAULT_AI_PROVIDER,
            model=settings.DEFAULT_AI_MODEL,
            system_prompt=(
                f"You are {assistant}, an advanced AI assistant. "
                "Generate only the spoken greeting text — no meta-commentary, no quotes, no formatting."
            ),
        )
        greeting_text = result["response"].strip()
    else:
        # Static fallback when no API key is configured
        greetings = {
            "morning": f"Good morning, {owner}. All systems are online. Today is {date_str}. I am ready to assist you.",
            "afternoon": f"Good afternoon, {owner}. All systems are online. Today is {date_str}. I am ready to assist you.",
            "evening": f"Good evening, {owner}. All systems are online. Today is {date_str}. I am ready to assist you.",
        }
        greeting_text = greetings[time_of_day]

    # Synthesize voice — use voice_id from query param if provided
    audio_bytes = await voice_service.synthesize(greeting_text, voice_id)
    audio_b64 = base64.b64encode(audio_bytes).decode("utf-8") if audio_bytes else ""

    return {
        "text": greeting_text,
        "audio_base64": audio_b64,
        "time_of_day": time_of_day,
        "date": date_str,
    }


@router.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    client_id = f"chat_{id(websocket)}"
    await manager.connect(websocket, client_id)
    try:
        while True:
            data = await websocket.receive_json()
            message = data.get("message", "")
            session_id = data.get("session_id", str(uuid.uuid4()))
            provider = data.get("provider", "anthropic")
            model = data.get("model")

            await manager.send_personal(
                {"type": "thinking", "session_id": session_id},
                client_id,
            )

            result = await ai_service.chat(
                message=message,
                session_id=session_id,
                provider=provider,
                model=model,
            )

            await manager.send_personal(
                {
                    "type": "ai_response",
                    "session_id": session_id,
                    "response": result["response"],
                    "model": result["model"],
                    "provider": result["provider"],
                },
                client_id,
            )
    except WebSocketDisconnect:
        manager.disconnect(client_id)
