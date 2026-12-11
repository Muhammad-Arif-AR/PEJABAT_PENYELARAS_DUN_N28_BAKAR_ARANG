"""Speech engines. One interface, so the bake-off winner (replica/malay-accuracy.md) can be
swapped in by setting KLIP_ASR_ENGINE, and engines can be mixed by language later.

An engine returns words in the shared shape (see words.py) with `i` numbered from 0.
"""
from __future__ import annotations

import os
from typing import Protocol

from ..words import Word


class Engine(Protocol):
    name: str

    def transcribe(self, audio_path: str, *, language: str, vocabulary: list[str]) -> list[Word]: ...


def get_engine(name: str | None = None) -> Engine:
    name = name or os.environ.get("KLIP_ASR_ENGINE", "faster-whisper")
    if name == "faster-whisper":
        from .whisper_local import FasterWhisper

        return FasterWhisper()
    if name == "fixture":
        from .fixture import FixtureEngine

        return FixtureEngine()
    raise ValueError(f"unknown ASR engine: {name}")
