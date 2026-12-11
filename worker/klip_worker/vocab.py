"""Workspace vocabulary: fix names and terms the engine is known to mishear.

Deterministic, runs before the LLM pass. A term like "Bakar Arang" with sounds_like
["bakar arung", "bakaran"] replaces those word runs. A run of n words becomes the term's
words when the counts match (keeping each word's timing); otherwise the whole term goes on
the first word, which takes the run's full time span, and the rest of the run is dropped.
The term written in the wrong case ("bakar arang") is also fixed.
"""
from __future__ import annotations

import re

from .words import Word, bare, renumber

_TRAIL = re.compile(r"[^\w]+$", re.UNICODE)
_LEAD = re.compile(r"^[^\w]+", re.UNICODE)


def _tokens(phrase: str) -> list[str]:
    return [t for t in (bare(x) for x in phrase.split()) if t]


def apply_vocabulary(words: list[Word], terms: list[dict]) -> tuple[list[Word], int]:
    """Returns (new words, renumbered) and how many runs were replaced."""
    patterns: list[tuple[list[str], str]] = []
    for t in terms:
        term = t["term"].strip()
        if not term:
            continue
        for p in [term, *t.get("sounds_like", [])]:
            toks = _tokens(p)
            if toks:
                patterns.append((toks, term))
    # longest pattern first, so "bakar arung" wins over "bakar"
    patterns.sort(key=lambda p: -len(p[0]))

    out: list[Word] = []
    k = 0
    changed = 0
    keys = [bare(w["w"]) for w in words]
    while k < len(words):
        hit = None
        for toks, term in patterns:
            n = len(toks)
            if keys[k:k + n] == toks:
                hit = (n, term)
                break
        if not hit:
            out.append(words[k])
            k += 1
            continue
        n, term = hit
        run = words[k:k + n]
        lead = _LEAD.match(run[0]["w"])
        trail = _TRAIL.search(run[-1]["w"])
        term_words = term.split()
        if len(term_words) == n:
            new = [{**w, "w": tw} for w, tw in zip(run, term_words)]
        else:
            new = [{**run[0], "w": term, "e": run[-1]["e"], "conf": min(w["conf"] for w in run)}]
        if lead:
            new[0] = {**new[0], "w": lead.group(0) + new[0]["w"]}
        if trail:
            new[-1] = {**new[-1], "w": new[-1]["w"] + trail.group(0)}
        if [w["w"] for w in new] != [w["w"] for w in run]:
            changed += 1
        out.extend(new)
        k += n
    return renumber(out), changed
