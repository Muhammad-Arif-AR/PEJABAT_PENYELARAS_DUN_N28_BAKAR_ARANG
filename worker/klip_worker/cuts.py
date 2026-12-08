"""Words deleted in the editor (edits.deleted: [[first, last], ...] word indices) are cut out.

A cut runs from the first deleted word's start to the next kept word's start, so the pause after
the deleted words goes too. keep_segments gives the parts of the clip that stay, in source ms;
retime maps kept words onto the shortened clip's timeline (0 = clip start). Mirror: lib/cuts.ts.
"""
from __future__ import annotations

from .words import Word


def keep_segments(words: list[Word], start_ms: int, end_ms: int, deleted: list) -> list[tuple[int, int]]:
    inside = [w for w in words if w["s"] >= start_ms and w["e"] <= end_ms]
    gone = set()
    for r in deleted or []:
        try:
            a, b = int(r[0]), int(r[1])
        except (TypeError, ValueError, IndexError):
            continue
        gone.update(range(a, b + 1))
    cuts: list[tuple[int, int]] = []
    k = 0
    while k < len(inside):
        if inside[k]["i"] not in gone:
            k += 1
            continue
        j = k
        while j < len(inside) and inside[j]["i"] in gone:
            j += 1
        a = start_ms if k == 0 else inside[k]["s"]
        b = inside[j]["s"] if j < len(inside) else end_ms
        cuts.append((a, b))
        k = j
    keep, t = [], start_ms
    for a, b in cuts:
        if a > t:
            keep.append((t, a))
        t = max(t, b)
    if end_ms > t:
        keep.append((t, end_ms))
    return keep


def retime(words: list[Word], keep: list[tuple[int, int]], timing: dict | None = None) -> list[Word]:
    """Kept words on the clip's timeline. A word is kept by its transcript times; caption times
    the user set in the editor (edits.timing: {"i": [start_ms, end_ms]}) then replace them,
    held inside the word's own kept segment."""
    timing = timing or {}
    out, offset = [], 0
    for a, b in keep:
        for w in words:
            if w["s"] >= a and w["e"] <= b:
                s, e = w["s"], w["e"]
                t = timing.get(str(w["i"]))
                if isinstance(t, (list, tuple)) and len(t) == 2:
                    try:
                        ts, te = max(a, int(t[0])), min(b, int(t[1]))
                    except (TypeError, ValueError):
                        ts, te = s, e
                    if te > ts:
                        s, e = ts, te
                out.append({**w, "s": s - a + offset, "e": e - a + offset})
        offset += b - a
    return out
