"""A stand-in engine for tests and local runs without a GPU: it returns the words stored in
a JSON file (KLIP_FIXTURE_WORDS), cut to the audio's length."""
from __future__ import annotations

import json
import os
import wave

from ..words import Word, renumber


class FixtureEngine:
    name = "fixture"

    def __init__(self, path: str | None = None) -> None:
        self.path = path or os.environ["KLIP_FIXTURE_WORDS"]

    def transcribe(self, audio_path: str, *, language: str, vocabulary: list[str]) -> list[Word]:
        with open(self.path, encoding="utf-8") as f:
            words = json.load(f)
        with wave.open(audio_path) as wav:
            length_ms = wav.getnframes() * 1000 // wav.getframerate()
        return renumber([w for w in words if w["e"] <= length_ms])
