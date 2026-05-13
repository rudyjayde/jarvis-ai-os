import uuid
from enum import Enum
from typing import Optional, List, Dict, Any

import httpx

from app.core.config import settings
from app.core.logging_config import get_logger

logger = get_logger(__name__)


class AIProvider(str, Enum):
    OPENAI = "openai"
    ANTHROPIC = "anthropic"
    GEMINI = "gemini"
    OLLAMA = "ollama"


AVAILABLE_MODELS = [
    {"id": "gpt-4o", "name": "GPT-4o", "provider": "openai", "description": "Most capable OpenAI model", "context_window": 128000},
    {"id": "gpt-4o-mini", "name": "GPT-4o Mini", "provider": "openai", "description": "Fast and cost-effective", "context_window": 128000},
    {"id": "gpt-3.5-turbo", "name": "GPT-3.5 Turbo", "provider": "openai", "description": "Fast and affordable", "context_window": 16385},
    {"id": "claude-opus-4-7", "name": "Claude Opus 4.7", "provider": "anthropic", "description": "Most intelligent Claude", "context_window": 200000},
    {"id": "claude-sonnet-4-6", "name": "Claude Sonnet 4.6", "provider": "anthropic", "description": "Ideal balance", "context_window": 200000},
    {"id": "claude-3-5-haiku-20241022", "name": "Claude Haiku 3.5", "provider": "anthropic", "description": "Fast and compact", "context_window": 200000},
    {"id": "gemini-1.5-pro", "name": "Gemini 1.5 Pro", "provider": "gemini", "description": "Google's best model", "context_window": 1000000},
    {"id": "gemini-1.5-flash", "name": "Gemini 1.5 Flash", "provider": "gemini", "description": "Fast Google model", "context_window": 1000000},
    {"id": "llama2", "name": "Llama 2", "provider": "ollama", "description": "Local open-source model", "context_window": 4096},
    {"id": "mistral", "name": "Mistral", "provider": "ollama", "description": "Local efficient model", "context_window": 8192},
]


class AIService:
    def __init__(self):
        self._openai_client = None
        self._anthropic_client = None

    def _get_openai(self):
        if not self._openai_client and settings.OPENAI_API_KEY:
            from openai import AsyncOpenAI
            self._openai_client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        return self._openai_client

    def _get_anthropic(self):
        if not self._anthropic_client and settings.ANTHROPIC_API_KEY:
            import anthropic
            self._anthropic_client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        return self._anthropic_client

    def get_jarvis_system_prompt(self) -> str:
        return (
            f"You are {settings.ASSISTANT_NAME} (Just A Rather Very Intelligent System), "
            f"an advanced AI assistant created to serve {settings.OWNER_NAME}. "
            "Be precise, professional, and concise. Provide actionable responses. "
            "When discussing system operations, be clear about what actions you're taking. "
            "Your tone is professional and direct, like the AI from Iron Man. "
            "Never be verbose when brevity suffices. Address the user as Sir or by their name when appropriate."
        )

    def _best_available_provider(self) -> tuple[str, str]:
        """Return the best provider/model available right now."""
        if settings.ANTHROPIC_API_KEY:
            return "anthropic", settings.DEFAULT_AI_MODEL
        if settings.OPENAI_API_KEY:
            return "openai", "gpt-4o-mini"
        if settings.GEMINI_API_KEY:
            return "gemini", "gemini-1.5-flash"
        # Ollama — always available offline
        return "ollama", settings.OLLAMA_DEFAULT_MODEL

    async def chat(
        self,
        message: str,
        session_id: Optional[str] = None,
        provider: Optional[str] = None,
        model: Optional[str] = None,
        context: Optional[List[dict]] = None,
        system_prompt: Optional[str] = None,
        web_search: bool = True,
    ) -> Dict[str, Any]:
        if not session_id:
            session_id = str(uuid.uuid4())

        # Auto-select best available provider if not specified
        if not provider or provider == settings.DEFAULT_AI_PROVIDER:
            best_provider, best_model = self._best_available_provider()
            provider = provider or best_provider
            model = model or best_model
        else:
            model = model or settings.DEFAULT_AI_MODEL

        system = system_prompt or self.get_jarvis_system_prompt()

        # Inject web search context when online
        enriched_message = message
        if web_search and system_prompt is None:
            try:
                from app.services.web_search_service import is_online, web_search as do_search, format_search_context
                online = await is_online()
                if online:
                    results = await do_search(message)
                    context_str = format_search_context(results)
                    if context_str:
                        enriched_message = f"{message}\n\n{context_str}"
            except Exception:
                pass

        messages = context or []
        messages.append({"role": "user", "content": enriched_message})

        try:
            if provider == AIProvider.OPENAI:
                result = await self._chat_openai(messages, model, system)
            elif provider == AIProvider.ANTHROPIC:
                result = await self._chat_anthropic(messages, model, system)
            elif provider == AIProvider.GEMINI:
                result = await self._chat_gemini(messages, model, system)
            elif provider == AIProvider.OLLAMA:
                result = await self._chat_ollama(messages, model, system)
            else:
                result = await self._chat_anthropic(messages, model, system)

            result["session_id"] = session_id
            result["provider"] = provider
            return result

        except Exception as e:
            logger.error(f"AI chat error [{provider}]: {e}")
            return {
                "response": f"I encountered an error communicating with the {provider} service. Please check your API key configuration.",
                "model": model,
                "provider": provider,
                "tokens_used": 0,
                "session_id": session_id,
            }

    async def _chat_openai(self, messages: List[dict], model: str, system: str) -> dict:
        client = self._get_openai()
        if not client:
            raise ValueError("OpenAI API key not configured")

        formatted = [{"role": "system", "content": system}] + messages
        response = await client.chat.completions.create(
            model=model,
            messages=formatted,
            max_tokens=2048,
        )
        return {
            "response": response.choices[0].message.content,
            "model": response.model,
            "tokens_used": response.usage.total_tokens if response.usage else 0,
        }

    async def _chat_anthropic(self, messages: List[dict], model: str, system: str) -> dict:
        client = self._get_anthropic()
        if not client:
            raise ValueError("Anthropic API key not configured")

        response = await client.messages.create(
            model=model,
            max_tokens=2048,
            system=system,
            messages=messages,
        )
        return {
            "response": response.content[0].text,
            "model": response.model,
            "tokens_used": response.usage.input_tokens + response.usage.output_tokens,
        }

    async def _chat_gemini(self, messages: List[dict], model: str, system: str) -> dict:
        if not settings.GEMINI_API_KEY:
            raise ValueError("Gemini API key not configured")

        import google.generativeai as genai
        genai.configure(api_key=settings.GEMINI_API_KEY)
        gemini_model = genai.GenerativeModel(model_name=model, system_instruction=system)

        history = []
        for msg in messages[:-1]:
            role = "user" if msg["role"] == "user" else "model"
            history.append({"role": role, "parts": [msg["content"]]})

        chat = gemini_model.start_chat(history=history)
        response = await chat.send_message_async(messages[-1]["content"])
        return {
            "response": response.text,
            "model": model,
            "tokens_used": None,
        }

    async def _chat_ollama(self, messages: List[dict], model: str, system: str) -> dict:
        url = f"{settings.OLLAMA_BASE_URL}/api/chat"
        payload = {
            "model": model,
            "messages": [{"role": "system", "content": system}] + messages,
            "stream": False,
        }
        async with httpx.AsyncClient(timeout=60) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
            data = response.json()
            return {
                "response": data["message"]["content"],
                "model": model,
                "tokens_used": data.get("eval_count"),
            }

    async def classify_command(self, text: str) -> Dict[str, Any]:
        prompt = (
            "Classify the following user input into one of these intents: "
            "chat, system_command, file_operation, web_search, automation, media_control. "
            "Return JSON: {\"intent\": \"...\", \"confidence\": 0.95, \"extracted_params\": {}}. "
            f"Input: \"{text}\""
        )
        try:
            result = await self.chat(
                message=prompt,
                provider=settings.DEFAULT_AI_PROVIDER,
                model=settings.DEFAULT_AI_MODEL,
            )
            import json
            text_response = result["response"].strip()
            # Extract JSON from response
            start = text_response.find("{")
            end = text_response.rfind("}") + 1
            if start >= 0 and end > start:
                return json.loads(text_response[start:end])
        except Exception as e:
            logger.error(f"Command classification error: {e}")
        return {"intent": "chat", "confidence": 0.5, "extracted_params": {}}

    def get_available_models(self) -> List[dict]:
        models = []
        for m in AVAILABLE_MODELS:
            is_available = False
            if m["provider"] == "openai" and settings.OPENAI_API_KEY:
                is_available = True
            elif m["provider"] == "anthropic" and settings.ANTHROPIC_API_KEY:
                is_available = True
            elif m["provider"] == "gemini" and settings.GEMINI_API_KEY:
                is_available = True
            elif m["provider"] == "ollama":
                is_available = True  # Always show ollama models
            m_copy = m.copy()
            m_copy["is_available"] = is_available
            models.append(m_copy)
        return models


ai_service = AIService()
