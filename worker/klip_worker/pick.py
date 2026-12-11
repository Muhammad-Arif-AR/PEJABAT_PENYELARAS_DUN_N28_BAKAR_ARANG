"""Choose the clips.

The transcript is split into sentences; the model sees numbered sentences with times and
proposes clips as sentence ranges, so every clip starts and ends on a sentence boundary.
Long videos go in overlapping windows. Then, here: lengths are checked against the
project's range, overlapping picks are merged (the better one wins), and the best are kept.

Without an LLM (no key during local development), `pick_plain` cuts the talk into
sentence-aligned pieces of the target length. It is for testing the pipeline, not a product.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass, field

from .llm import Llm, LlmRefused
from .words import Sentence

log = logging.getLogger(__name__)

WINDOW_MS = 15 * 60_000
WINDOW_OVERLAP_MS = 2 * 60_000
LENGTH_SLACK = 0.15   # accept clips up to 15% outside the requested range


@dataclass
class Pick:
    a: int                  # first sentence
    b: int                  # last sentence (inclusive)
    s: int
    e: int
    title: str
    description: str
    hashtags: list[str]
    breakdown: dict = field(default_factory=dict)

    @property
    def score(self) -> int:
        b = self.breakdown
        # the hook matters most for short-form; weights add up to 1
        v = 0.4 * b.get("hook", 0) + 0.2 * b.get("flow", 0) + 0.3 * b.get("value", 0) + 0.1 * b.get("trend", 0)
        return max(0, min(99, round(v)))


SYSTEM = """You are a short-form video editor for Malaysian creators. You read the transcript \
of a long video (Bahasa Melayu, dialects, Manglish) and pick the moments that work as \
stand-alone vertical clips for TikTok, Reels and Shorts.

The transcript comes as numbered sentences: [n] (start-end seconds) text.
Return clips as sentence ranges {"first": n, "last": m}. A good clip:
- opens with a hook in its first sentence (a question, a bold claim, a surprise, an emotion);
- makes sense to someone who has not seen the rest of the video;
- ends on a complete thought, not mid-argument;
- fits the requested length range.

For each clip give, in the language of the video:
- title: up to 60 characters, a scroll-stopping hook, no clickbait the clip does not deliver;
- description: one or two sentences for the post caption;
- hashtags: 3 to 5, without the # sign, lowercase.
Score each from 0 to 99 (be strict: most clips are 40-80):
- hook: how strongly the first seconds stop a scroll;
- flow: how complete and self-contained it is;
- value: insight, emotion, humour or usefulness;
- trend: fit with what short-form audiences in Malaysia engage with.
Clips may not overlap. Pick only moments that are genuinely good; fewer is fine."""

SCHEMA = {
    "type": "object",
    "properties": {
        "clips": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "first": {"type": "integer"},
                    "last": {"type": "integer"},
                    "title": {"type": "string"},
                    "description": {"type": "string"},
                    "hashtags": {"type": "array", "items": {"type": "string"}},
                    "hook": {"type": "integer"},
                    "flow": {"type": "integer"},
                    "value": {"type": "integer"},
                    "trend": {"type": "integer"},
                },
                "required": ["first", "last", "title", "description", "hashtags", "hook", "flow", "value", "trend"],
                "additionalProperties": False,
            },
        }
    },
    "required": ["clips"],
    "additionalProperties": False,
}


# Genre hint from the new-project form. Keys mirror lib/genre.ts; "auto" adds nothing.
GENRES = {
    "ceramah": "A talk or speech to an audience. Prefer complete points, strong statements, stories and calls to action; avoid greetings and thank-yous.",
    "podcast": "A podcast or interview. Prefer a full question-and-answer exchange, surprising opinions and personal stories; keep both speakers' turns intact.",
    "tutorial": "A tutorial or lesson. Prefer one self-contained tip or step that makes sense without the rest; avoid clips that refer back to earlier steps.",
    "berita": "News or a briefing. Prefer the key facts: what changes, for whom, when and where; avoid procedural openings.",
    "vlog": "A vlog. Prefer funny, emotional or surprising moments and reactions with a clear setup and payoff.",
}


def genre_line(genre: str) -> str:
    g = GENRES.get(genre)
    return f"Video type: {g}" if g else "Video type: (not given)"


def _fmt(sents: list[Sentence]) -> str:
    return "\n".join(f"[{x.n}] ({x.s / 1000:.1f}-{x.e / 1000:.1f}) {x.text}" for x in sents)


def _windows(sents: list[Sentence]) -> list[list[Sentence]]:
    if not sents:
        return []
    out, start = [], 0
    while start < len(sents):
        t0 = sents[start].s
        end = start
        while end + 1 < len(sents) and sents[end + 1].e - t0 <= WINDOW_MS:
            end += 1
        out.append(sents[start:end + 1])
        if end == len(sents) - 1:
            break
        nxt = end
        while nxt > start and sents[end].e - sents[nxt].s < WINDOW_OVERLAP_MS:
            nxt -= 1
        start = max(nxt, start + 1)
    return out


def target_count(duration_ms: int) -> int:
    """Roughly one clip per three minutes of talk, between 3 and 15."""
    return max(3, min(15, round(duration_ms / 180_000)))


def _clean_tags(tags: list[str]) -> list[str]:
    out = []
    for t in tags:
        t = t.strip().lstrip("#").replace(" ", "").lower()
        if t and t not in out:
            out.append(t)
    return out[:5]


def _clamp(v) -> int:
    try:
        return max(0, min(99, int(v)))
    except (TypeError, ValueError):
        return 0


def pick_clips(
    sents: list[Sentence], llm: Llm, *, min_sec: int, max_sec: int, prompt: str = "", title: str = "",
    genre: str = "auto",
) -> list[Pick]:
    if not sents:
        return []
    duration = sents[-1].e - sents[0].s
    want = target_count(duration)
    lo, hi = min_sec * 1000 * (1 - LENGTH_SLACK), max_sec * 1000 * (1 + LENGTH_SLACK)
    by_n = {x.n: x for x in sents}
    candidates: list[Pick] = []
    windows = _windows(sents)
    per_window = max(2, -(-want * 2 // len(windows)))  # ask for about twice what we keep
    for win in windows:
        user = "\n".join([
            f"Video title: {title or '(none)'}",
            f"Clip length: {min_sec}-{max_sec} seconds.",
            genre_line(genre),
            f"Creator's request: {prompt}" if prompt else "Creator's request: (none, pick the best moments)",
            f"Return up to {per_window} clips.",
            "",
            _fmt(win),
        ])
        try:
            reply = llm.json(SYSTEM, user, SCHEMA, effort="high")
        except LlmRefused as e:
            log.warning("clip picking refused for a window: %s", e)
            continue
        win_ns = {x.n for x in win}
        for c in reply.get("clips", []):
            a, b = c.get("first"), c.get("last")
            if a not in win_ns or b not in win_ns or b < a:
                continue
            s, e = by_n[a].s, by_n[b].e
            if not lo <= e - s <= hi:
                continue
            candidates.append(Pick(
                a, b, s, e,
                title=c.get("title", "").strip()[:80] or by_n[a].text[:60],
                description=c.get("description", "").strip(),
                hashtags=_clean_tags(c.get("hashtags", [])),
                breakdown={k: _clamp(c.get(k)) for k in ("hook", "flow", "value", "trend")},
            ))
    return _best(candidates, want)


def _best(candidates: list[Pick], want: int) -> list[Pick]:
    kept: list[Pick] = []
    for p in sorted(candidates, key=lambda p: -p.score):
        if any(min(p.e, k.e) - max(p.s, k.s) > 0 for k in kept):
            continue
        kept.append(p)
        if len(kept) == want:
            break
    return sorted(kept, key=lambda p: -p.score)


def pick_plain(sents: list[Sentence], *, min_sec: int, max_sec: int) -> list[Pick]:
    """Keyless fallback: consecutive sentence-aligned pieces near the middle of the range."""
    if not sents:
        return []
    target = (min_sec + max_sec) / 2 * 1000
    out: list[Pick] = []
    a = 0
    while a < len(sents):
        b = a
        while b + 1 < len(sents) and sents[b + 1].e - sents[a].s <= target:
            b += 1
        s, e = sents[a].s, sents[b].e
        if e - s >= min_sec * 1000 * (1 - LENGTH_SLACK):
            first = sents[a].text
            out.append(Pick(a, b, s, e, title=first[:60], description="", hashtags=[],
                            breakdown={"hook": 50, "flow": 50, "value": 50, "trend": 50}))
        a = b + 1
    return out[: target_count(sents[-1].e - sents[0].s)]
