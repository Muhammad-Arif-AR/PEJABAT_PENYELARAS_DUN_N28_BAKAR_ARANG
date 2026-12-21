"""Controlled LLM correction of the transcript (replica/malay-accuracy.md, step 3).

The model sees words by index and may only replace single words at given indices: no
inserts, deletes or reordering, so every word keeps its timing. Each replacement is then
checked here, not trusted:
  - the index exists and the new text is one word;
  - the new word is close in spelling to the old one, unless it is a vocabulary term
    (stops the model from rewriting meaning or turning dialect into standard Malay);
  - if more than MAX_CHANGE_RATE of a chunk would change, the whole chunk is rejected.
"""
from __future__ import annotations

import difflib
import logging

from .llm import Llm, LlmRefused
from .words import Word, bare

log = logging.getLogger(__name__)

MAX_CHANGE_RATE = 0.08
CHUNK_WORDS = 1200
MIN_SIMILARITY = 0.5

SYSTEM = """You proofread automatic transcripts of Malaysian speech: Bahasa Melayu, \
regional dialects (utara, Kelantan, Terengganu, Sabah, Sarawak) and Malay-English code-switching.

You get numbered words, written as [index]word. Return only the words the speech engine \
misspelled or misheard, as {"i": index, "w": corrected word}.

Rules:
- Fix spelling to DBP standard only when the speaker said the standard word. Keep dialect \
and spoken forms exactly as spoken: tak, nak, dah, hang, depa, kami, cek, hampa, awat, \
mung, demo, gapo stay as they are.
- Fix names of people, places, organisations and brands, using the vocabulary list first.
- English words spoken in English stay in English, with English spelling.
- Never change meaning, word order or the number of words. One index in, one word out. \
Do not merge or split words.
- Keep punctuation attached to a word as it is unless it is clearly wrong.
- When unsure, leave the word alone. Most chunks need few or no changes."""

SCHEMA = {
    "type": "object",
    "properties": {
        "replacements": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"i": {"type": "integer"}, "w": {"type": "string"}},
                "required": ["i", "w"],
                "additionalProperties": False,
            },
        }
    },
    "required": ["replacements"],
    "additionalProperties": False,
}


def _user_message(chunk: list[Word], title: str, vocab: list[str]) -> str:
    lines = [f"Video title: {title or '(none)'}"]
    lines.append("Vocabulary (correct spellings): " + (", ".join(vocab) if vocab else "(none)"))
    lines.append("")
    lines.append(" ".join(f"[{w['i']}]{w['w']}" for w in chunk))
    return "\n".join(lines)


def _acceptable(old: str, new: str, vocab_keys: set[str]) -> bool:
    if not new.strip() or len(new.split()) != 1:
        return False
    if new == old:
        return False
    if bare(new) in vocab_keys:
        return True
    return difflib.SequenceMatcher(None, bare(old), bare(new)).ratio() >= MIN_SIMILARITY


def correct_words(words: list[Word], llm: Llm, *, title: str = "", vocab: list[str] | None = None) -> tuple[list[Word], float]:
    """Returns (corrected words, share of words changed)."""
    vocab = vocab or []
    vocab_keys = {bare(v) for term in vocab for v in term.split()}
    out = [dict(w) for w in words]
    changed = 0
    for start in range(0, len(words), CHUNK_WORDS):
        chunk = words[start:start + CHUNK_WORDS]
        try:
            reply = llm.json(SYSTEM, _user_message(chunk, title, vocab), SCHEMA, effort="medium")
        except LlmRefused as e:
            log.warning("correction refused for chunk at %d: %s; keeping it as is", start, e)
            continue
        by_index = {w["i"]: w for w in chunk}
        accepted: dict[int, str] = {}
        for r in reply.get("replacements", []):
            i, new = r.get("i"), r.get("w", "")
            w = by_index.get(i)
            if w is None or i in accepted:
                continue
            if _acceptable(w["w"], new, vocab_keys):
                accepted[i] = new.strip()
        if len(accepted) > MAX_CHANGE_RATE * len(chunk):
            log.warning("correction rejected for chunk at %d: %d of %d words", start, len(accepted), len(chunk))
            continue
        for i, new in accepted.items():
            out[i] = {**out[i], "w": new, "fixed": True}
        changed += len(accepted)
    return out, (changed / len(words) if words else 0.0)
