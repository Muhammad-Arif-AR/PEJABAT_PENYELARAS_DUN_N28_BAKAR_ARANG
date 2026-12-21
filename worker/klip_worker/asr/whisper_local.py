"""Whisper on our own GPU through faster-whisper (CTranslate2).

The model is a setting: KLIP_WHISPER_MODEL takes a faster-whisper size name ("large-v3",
"large-v3-turbo") or a path / Hugging Face id of a CTranslate2 conversion, such as a
converted Mesolitica Malaysian Whisper. The bake-off decides which.
"""
from __future__ import annotations

import os

from ..words import Word
from .langtag import tag_language

LANG = {"ms": "ms", "en": "en", "ms-en": "ms", "auto": None}


class FasterWhisper:
    name = "faster-whisper"

    def __init__(self) -> None:
        from faster_whisper import WhisperModel

        self.model_name = os.environ.get("KLIP_WHISPER_MODEL", "large-v3")
        device = os.environ.get("KLIP_WHISPER_DEVICE", "auto")
        compute = os.environ.get("KLIP_WHISPER_COMPUTE", "default")
        self.name = f"faster-whisper:{self.model_name}"
        self.model = WhisperModel(self.model_name, device=device, compute_type=compute)

    def transcribe(self, audio_path: str, *, language: str, vocabulary: list[str]) -> list[Word]:
        # Whisper has no keyword boost; names in the initial prompt make it likelier to spell them right.
        prompt = ("Nama: " + ", ".join(vocabulary[:60]) + ".") if vocabulary else None
        segments, info = self.model.transcribe(
            audio_path,
            language=LANG.get(language),
            word_timestamps=True,
            vad_filter=True,
            initial_prompt=prompt,
            condition_on_previous_text=False,  # avoids runaway repetition on long audio
        )
        base = "en" if info.language == "en" else "ms"
        words: list[Word] = []
        for seg in segments:
            for w in seg.words or []:
                text = w.word.strip()
                if not text:
                    continue
                words.append({
                    "i": len(words), "w": text, "s": round(w.start * 1000), "e": round(w.end * 1000),
                    "conf": round(float(w.probability), 3), "lang": base,
                })
        if language in ("ms-en", "auto") and base == "ms":
            tag_language(words)
        return words
