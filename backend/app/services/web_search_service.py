import asyncio
import httpx
from app.core.logging_config import get_logger

logger = get_logger(__name__)


async def is_online() -> bool:
    try:
        async with httpx.AsyncClient(timeout=3) as client:
            await client.get("https://www.google.com")
        return True
    except Exception:
        return False


async def web_search(query: str, max_results: int = 4) -> list[dict]:
    """Search DuckDuckGo — no API key needed."""
    try:
        url = "https://api.duckduckgo.com/"
        params = {"q": query, "format": "json", "no_html": "1", "skip_disambig": "1"}
        async with httpx.AsyncClient(timeout=8) as client:
            res = await client.get(url, params=params)
            data = res.json()

        results = []

        # Abstract / instant answer
        if data.get("AbstractText"):
            results.append({
                "title": data.get("Heading", ""),
                "snippet": data["AbstractText"][:400],
                "url": data.get("AbstractURL", ""),
            })

        # Related topics
        for topic in data.get("RelatedTopics", [])[:max_results]:
            if isinstance(topic, dict) and topic.get("Text"):
                results.append({
                    "title": topic.get("Text", "")[:80],
                    "snippet": topic.get("Text", "")[:300],
                    "url": topic.get("FirstURL", ""),
                })
            if len(results) >= max_results:
                break

        return results
    except Exception as e:
        logger.warning(f"Web search failed: {e}")
        return []


def format_search_context(results: list[dict]) -> str:
    if not results:
        return ""
    lines = ["[WEB CONTEXT — use this to enrich your answer]"]
    for r in results:
        lines.append(f"• {r['title']}: {r['snippet']}")
    return "\n".join(lines)
