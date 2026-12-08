"""Caption spelling, the workspace's "Ejaan: Baku / Ikut sebutan" setting.

Only the caption text changes; the transcript keeps what was said. "sebutan" shows speech
as spoken and only expands chat-style abbreviations. "baku" also maps common spoken short
forms to standard spelling (DBP). The list is short on purpose: each entry must be safe in
any context. Ambiguous ones (e.g. "kan", "je") are left alone.
"""
from __future__ import annotations

import re

from .words import bare

ABBREVIATIONS = {
    "yg": "yang", "dgn": "dengan", "utk": "untuk", "tdk": "tidak", "sbb": "sebab",
    "dlm": "dalam", "pd": "pada", "kpd": "kepada", "drpd": "daripada", "mcm": "macam",
}

BAKU = {
    "tak": "tidak", "takde": "tiada", "tiade": "tiada", "nak": "hendak", "dah": "sudah",
    "camne": "macam mana", "macamne": "macam mana", "kenape": "kenapa", "ape": "apa",
    "sape": "siapa", "mane": "mana", "tu": "itu", "ni": "ini",
    "takpe": "tidak apa", "xde": "tiada",
}

_SPLIT = re.compile(r"^([^\w]*)(.*?)([^\w]*)$", re.UNICODE)


def caption_word(w: str, mode: str) -> str:
    lead, core, trail = _SPLIT.match(w).groups()
    key = bare(core)
    new = ABBREVIATIONS.get(key)
    if new is None and mode == "baku":
        new = BAKU.get(key)
    if new is None:
        return w
    if core[:1].isupper():
        new = new[:1].upper() + new[1:]
    return f"{lead}{new}{trail}"
