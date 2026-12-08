"""The LLM behind correction and clip picking.

`Llm.json()` takes a fixed system prompt, a user message and a JSON schema, and returns the
parsed object. The Claude implementation uses structured outputs so the reply always parses,
streams (transcripts can be long), and opts into server-side refusal fallbacks.
Tests and keyless local runs use a stand-in with the same method.
"""
from __future__ import annotations

import json
import logging
import os
from dataclasses import dataclass, field
from typing import Protocol

log = logging.getLogger(__name__)


class LlmRefused(Exception):
    pass


class Llm(Protocol):
    def json(self, system: str, user: str, schema: dict, *, effort: str = "medium") -> dict: ...


@dataclass
class Usage:
    input_tokens: int = 0
    output_tokens: int = 0
    cache_read_tokens: int = 0
    calls: int = 0


@dataclass
class ClaudeLlm:
    model: str = field(default_factory=lambda: os.environ.get("KLIP_LLM_MODEL", ""))
    usage: Usage = field(default_factory=Usage)

    def __post_init__(self):
        import anthropic  # imported here so tests without the SDK still load this module

        self._anthropic = anthropic
        self._client = anthropic.Anthropic(max_retries=4)

    def json(self, system: str, user: str, schema: dict, *, effort: str = "medium") -> dict:
        with self._client.beta.messages.stream(
            model=self.model,
            max_tokens=32000,
            # the system prompt is the same for every project, so it is cached
            system=[{"type": "text", "text": system, "cache_control": {"type": "ephemeral"}}],
            messages=[{"role": "user", "content": user}],
            output_config={"effort": effort, "format": {"type": "json_schema", "schema": schema}},
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
        ) as stream:
            msg = stream.get_final_message()
        u = msg.usage
        self.usage.calls += 1
        self.usage.input_tokens += u.input_tokens or 0
        self.usage.output_tokens += u.output_tokens or 0
        self.usage.cache_read_tokens += getattr(u, "cache_read_input_tokens", 0) or 0
        if msg.stop_reason == "refusal":
            raise LlmRefused(str(getattr(msg, "stop_details", "") or "refused"))
        if msg.stop_reason == "max_tokens":
            raise RuntimeError("LLM reply was cut off at max_tokens")
        text = next(b.text for b in msg.content if b.type == "text")
        return json.loads(text)


def default_llm() -> Llm | None:
    """Claude when a credential is configured, otherwise None (the pipeline then skips
    correction and uses the plain clip picker, and says so in the logs)."""
    if os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN"):
        if not os.environ.get("KLIP_LLM_MODEL"):
            log.warning("ANTHROPIC_API_KEY is set but KLIP_LLM_MODEL is not: correction off, heuristic clip picking")
            return None
        return ClaudeLlm()
    log.warning("no Anthropic credential: correction off, heuristic clip picking")
    return None
