import base64
from unittest.mock import AsyncMock

import httpx
import pytest

from app.ai.gateway.config import gateway_config
from app.ai.gateway.exceptions import LLMProviderAPIError
from app.ai.gateway.models.request import LLMRequest
from app.ai.gateway.providers.gemini.provider import GeminiProvider
from app.ai.gateway.providers.groq.provider import GroqProvider
from app.ai.gateway.providers.openai.provider import OpenAIProvider

IMAGES = [("image/jpeg", b"page")]


def test_copy_keeps_images():
    assert LLMRequest(prompt="read", images=IMAGES).model_copy().images == IMAGES


async def test_gemini_sends_image_bytes(monkeypatch):
    monkeypatch.setattr(gateway_config, "GEMINI_API_KEY", "test-key")
    post = AsyncMock(return_value=httpx.Response(
        200, json={"candidates": [{"content": {"parts": [{"text": "note"}]}}]},
    ))
    monkeypatch.setattr(httpx.AsyncClient, "post", post)

    await GeminiProvider().generate(LLMRequest(prompt="read", images=IMAGES))

    parts = post.await_args.kwargs["json"]["contents"][0]["parts"]
    assert parts[1] == {
        "inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(b"page").decode()}
    }


@pytest.mark.parametrize("provider", [GroqProvider, OpenAIProvider])
async def test_text_only_providers_refuse_images(provider, monkeypatch):
    post = AsyncMock()
    monkeypatch.setattr(httpx.AsyncClient, "post", post)

    with pytest.raises(LLMProviderAPIError) as refused:
        await provider().generate(LLMRequest(prompt="read", images=IMAGES))

    assert refused.value.status_code == 400
    post.assert_not_awaited()
