"""Mark English words inside Malay speech (Manglish), for the editor's per-segment language
tag. A word-list heuristic until an engine with per-word language is chosen: only common
English words that are not also Malay words are tagged."""
from __future__ import annotations

from ..words import Word, bare

# Common English function and content words that never occur as Malay words.
ENGLISH = set("""
the and but because so that this these those what which who why how when where is are was were
be been being have has had do does did will would can could should must might very really
actually basically literally you your yours we our they their them he she his her it its i my
me if then than also just only even still already about with without from into onto over under
after before between through during again because maybe okay ok yes yeah no not never always
sometimes thing things people time money business company market customer product service
content video channel subscribe like share follow comment post story feel think know want need
make made get got go going went come came see look good bad best better great nice cool amazing
problem point idea plan team work job life family friend friends school study learn learning
right wrong true false same different important first last next new old big small
""".split())


def tag_language(words: list[Word]) -> None:
    for w in words:
        if bare(w["w"]) in ENGLISH:
            w["lang"] = "en"
