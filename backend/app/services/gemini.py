import logging

from google import genai
from google.genai import types

from ..config import GEMINI_API_KEY, GEMINI_MODEL

logger = logging.getLogger(__name__)

_client = None


def _get_client():
    global _client
    if _client is None and GEMINI_API_KEY:
        _client = genai.Client(api_key=GEMINI_API_KEY)
    return _client


def stream_response(history: list[dict], system_prompt: str):
    """Yield answer text chunks from the (free) Gemini model."""
    client = _get_client()
    if client is None:
        yield (
            "I'm almost ready to help! Add a free Gemini API key to "
            "`backend/.env` (see README), restart the backend, and ask me again. "
            "You can get a key in seconds at aistudio.google.com — no credit card needed."
        )
        return

    try:
        response = client.models.generate_content_stream(
            model=GEMINI_MODEL,
            contents=history,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.7,
                max_output_tokens=4096,
            ),
        )
        for chunk in response:
            if chunk.text:
                yield chunk.text
    except Exception as exc:  # noqa: BLE001 - surface a friendly message
        logger.exception("Gemini streaming failed")
        yield (
            f"\n\n(I ran into a problem while thinking — {exc.__class__.__name__}. "
            f"Please check that GEMINI_API_KEY is valid and try again.)"
        )
