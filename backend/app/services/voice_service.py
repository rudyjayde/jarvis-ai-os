import asyncio
import io
import tempfile
from pathlib import Path
from typing import Optional

from app.core.config import settings
from app.core.logging_config import get_logger

logger = get_logger(__name__)

WAKE_WORDS = ["jarvis", "hey jarvis", "ok jarvis"]


class VoiceService:
    async def transcribe(self, audio_data: bytes, language: Optional[str] = None) -> str:
        lang = language or settings.LANGUAGE[:2]

        # Try OpenAI Whisper first (cloud)
        if settings.OPENAI_API_KEY:
            return await self._transcribe_openai(audio_data, lang)

        # Fall back to faster-whisper (local)
        return await self._transcribe_local(audio_data, lang)

    async def _transcribe_openai(self, audio_data: bytes, language: str) -> str:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            tmp.write(audio_data)
            tmp_path = tmp.name

        try:
            with open(tmp_path, "rb") as f:
                transcript = await client.audio.transcriptions.create(
                    model="whisper-1",
                    file=f,
                    language=language if language != "en" else None,
                )
            return transcript.text
        finally:
            Path(tmp_path).unlink(missing_ok=True)

    async def _transcribe_local(self, audio_data: bytes, language: str) -> str:
        try:
            from faster_whisper import WhisperModel
            model = WhisperModel("base", device="cpu", compute_type="int8")

            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp.write(audio_data)
                tmp_path = tmp.name

            try:
                segments, _ = model.transcribe(tmp_path, language=language)
                return " ".join(seg.text for seg in segments).strip()
            finally:
                Path(tmp_path).unlink(missing_ok=True)
        except ImportError:
            logger.warning("faster-whisper not available, transcription unavailable")
            return ""

    async def synthesize(self, text: str, voice_id: Optional[str] = None) -> bytes:
        voice = voice_id or settings.VOICE_ID

        # Try OpenAI TTS first
        if settings.OPENAI_API_KEY:
            return await self._synthesize_openai(text, voice)

        # Fall back to edge-tts (free, no API key needed)
        return await self._synthesize_edge_tts(text, voice)

    async def _synthesize_openai(self, text: str, voice: str) -> bytes:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        openai_voice = "onyx"  # Professional male voice
        response = await client.audio.speech.create(
            model="tts-1",
            voice=openai_voice,
            input=text,
        )
        return response.content

    async def _synthesize_edge_tts(self, text: str, voice: str) -> bytes:
        try:
            import edge_tts
            communicate = edge_tts.Communicate(text, voice)
            audio_data = io.BytesIO()
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    audio_data.write(chunk["data"])
            return audio_data.getvalue()
        except ImportError:
            logger.warning("edge-tts not available")
            return b""

    def detect_wake_word(self, text: str) -> bool:
        text_lower = text.lower().strip()
        return any(ww in text_lower for ww in WAKE_WORDS)


voice_service = VoiceService()
