"""Word lists and sentences.

A word is a dict with the same shape the web app reads (lib/data/types.ts `Word`):
{"i": index, "w": text, "s": start_ms, "e": end_ms, "conf": 0..1, "lang": "ms" | "en"}.
Indices are stable once the transcript is saved: edits and captions refer to them.
"""
from __future__ import annotations

import re
from dataclasses import dataclass

Word = dict

_SENT_END = re.compile(r"[.?!…]+[\"')\]]*$")
_STRIP = re.compile(r"^[^\w]+|[^\w]+$", re.UNICODE)

PAUSE_SENTENCE_MS = 700   # a pause this long ends a sentence even without punctuation
MAX_SENTENCE_WORDS = 45   # very long runs (no punctuation from the engine) are split at the longest pause


def bare(w: str) -> str:
    """Lowercase word without surrounding punctuation, for matching."""
    return _STRIP.sub("", w).lower()


def renumber(words: list[Word]) -> list[Word]:
    return [{**w, "i": n} for n, w in enumerate(words)]


@dataclass(frozen=True)
class Sentence:
    n: int          # sentence number
    a: int          # first word index
    b: int          # last word index (inclusive)
    s: int          # start ms
    e: int          # end ms
    text: str


def sentences(words: list[Word]) -> list[Sentence]:
    if not words:
        return []
    cuts: list[tuple[int, int]] = []
    start = 0
    for k, w in enumerate(words):
        last = k == len(words) - 1
        gap = 0 if last else words[k + 1]["s"] - w["e"]
        if last or _SENT_END.search(w["w"]) or gap >= PAUSE_SENTENCE_MS:
            cuts.extend(_split_long(words, start, k))
            start = k + 1
    out = []
    for n, (a, b) in enumerate(cuts):
        out.append(Sentence(n, a, b, words[a]["s"], words[b]["e"], " ".join(w["w"] for w in words[a:b + 1])))
    return out


def _split_long(words: list[Word], a: int, b: int) -> list[tuple[int, int]]:
    if b - a + 1 <= MAX_SENTENCE_WORDS:
        return [(a, b)]
    # split at the longest pause, keeping both halves at least 5 words
    best, best_gap = None, -1
    for k in range(a + 4, b - 4):
        gap = words[k + 1]["s"] - words[k]["e"]
        if gap > best_gap:
            best, best_gap = k, gap
    if best is None:
        return [(a, b)]
    return _split_long(words, a, best) + _split_long(words, best + 1, b)
