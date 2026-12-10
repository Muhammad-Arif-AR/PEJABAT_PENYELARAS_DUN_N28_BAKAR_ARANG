"""Caption translation for exports (MP4 burned in, or SRT).

The clip's caption words (spelling and editor fixes already applied, cuts already made) are
grouped into sentences; the LLM translates them by number, one sentence in, one sentence out.
Each translated sentence keeps its sentence's start and end, and its words share that time in
proportion to their length. Word timings are approximate, so the spoken-word highlight and
keyword marks are not used on translated captions.

Keep LANGUAGES in step with lib/languages.ts and the exports check in the migrations.
"""
from __future__ import annotations

import logging
import re

from .errors import UserFacingError
from .llm import Llm, LlmRefused
from .words import Word, sentences

log = logging.getLogger(__name__)

LANGUAGES = {
    "en": "English", "ms": "Malay (Bahasa Melayu, standard Malaysian spelling)",
    "zh": "Simplified Chinese", "ta": "Tamil", "id": "Indonesian", "ar": "Arabic",
    "ja": "Japanese", "ko": "Korean", "th": "Thai", "vi": "Vietnamese", "tl": "Filipino",
    "hi": "Hindi", "bn": "Bengali", "fr": "French", "de": "German", "es": "Spanish",
    "pt": "Portuguese", "ru": "Russian", "tr": "Turkish", "it": "Italian", "nl": "Dutch",
}
# written without spaces between words: captions are cut into runs of characters instead
NO_SPACES = {"zh", "ja", "th"}
CHARS_PER_TOKEN = {"zh": 6, "ja": 7, "th": 10}

CHUNK_SENTENCES = 60

SYSTEM = """You translate the captions of short videos, mostly Malaysian speech: Bahasa Melayu, \
regional dialects and Malay-English code-switching.

You get numbered sentences, written as [n] text, and a target language. Return every sentence \
translated, as {"n": number, "t": translation}, one for each number, in the same order.

Rules:
- Translate the meaning naturally for subtitles: short, plain, spoken style.
- Keep names of people, places, organisations and brands as they are.
- Do not merge or split sentences, add notes, or explain. One number in, one translation out.
- If a sentence is already in the target language, return it unchanged."""

SCHEMA = {
    "type": "object",
    "properties": {
        "lines": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {"n": {"type": "integer"}, "t": {"type": "string"}},
                "required": ["n", "t"],
                "additionalProperties": False,
            },
        }
    },
    "required": ["lines"],
    "additionalProperties": False,
}

_WS = re.compile(r"\s+")


def separator(lang: str | None) -> str:
    return "" if lang in NO_SPACES else " "


def _tokens(text: str, lang: str) -> list[str]:
    text = _WS.sub(" ", text).strip()
    if lang not in NO_SPACES:
        return text.split(" ") if text else []
    size = CHARS_PER_TOKEN[lang]
    flat = text.replace(" ", "")
    return [flat[k:k + size] for k in range(0, len(flat), size)]


def _spread(text: str, lang: str, start: int, end: int, first_index: int) -> list[Word]:
    toks = _tokens(text, lang)
    if not toks or end <= start:
        return []
    total = sum(len(t) for t in toks)
    out, t = [], start
    for k, tok in enumerate(toks):
        e = end if k == len(toks) - 1 else t + round((end - start) * len(tok) / total)
        out.append({"i": first_index + k, "w": tok, "s": t, "e": max(e, t + 1), "conf": 1.0, "lang": lang})
        t = e
    return out


def translate_words(words: list[Word], llm: Llm | None, lang: str) -> list[Word]:
    """words: the clip's caption words on its own timeline. Returns caption words in `lang`."""
    if lang not in LANGUAGES:
        raise UserFacingError("Bahasa kapsyen ini tidak disokong.")
    if llm is None:
        raise UserFacingError("Terjemahan kapsyen belum tersedia. Cuba lagi kemudian atau eksport dalam bahasa asal.")
    sents = sentences(words)
    got: dict[int, str] = {}
    for k in range(0, len(sents), CHUNK_SENTENCES):
        chunk = sents[k:k + CHUNK_SENTENCES]
        user = f"Target language: {LANGUAGES[lang]}\n\n" + "\n".join(f"[{s.n}] {s.text}" for s in chunk)
        try:
            reply = llm.json(SYSTEM, user, SCHEMA, effort="low")
        except LlmRefused as e:
            log.warning("translation refused for sentences from %d: %s; keeping the original text", k, e)
            continue
        wanted = {s.n for s in chunk}
        for item in reply.get("lines", []):
            n, t = item.get("n"), (item.get("t") or "").strip()
            if n in wanted and t and n not in got:
                got[n] = t
    missing = [s.n for s in sents if s.n not in got]
    if missing:
        log.warning("translation to %s missed %d of %d sentences; those keep the original text", lang, len(missing), len(sents))
    out: list[Word] = []
    for s in sents:
        text = got.get(s.n)
        if text is None:  # keep the original words and their real timings
            base = len(out)
            out.extend([{**w, "i": base + j} for j, w in enumerate(words[s.a:s.b + 1])])
        else:
            out.extend(_spread(text, lang, s.s, s.e, len(out)))
    return out
