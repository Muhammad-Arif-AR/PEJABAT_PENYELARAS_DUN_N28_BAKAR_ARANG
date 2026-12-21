"""Make the caption fonts libass can find by name: one static bold face per family.

libass matches a font loaded from fontsdir by its legacy family name (name ID 1) and does not
pick weights out of a variable font, so "Montserrat" never matched Montserrat[wght].ttf (its
name ID 1 is "Montserrat Thin") and captions fell back to whatever the system had.

Run from worker/ with fonttools installed (a dev-only tool; not needed at runtime):
    python tools/static_fonts.py SRC_DIR
SRC_DIR holds the upstream files (google/fonts, SIL OFL, no Reserved Font Name):
    Montserrat[wght].ttf  Nunito[wght].ttf  Poppins-ExtraBold.ttf  Anton-Regular.ttf
"""
import sys
from pathlib import Path

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

OUT = Path(__file__).resolve().parent.parent / "fonts"
JOBS = [  # (source file, family, weight to cut from a variable font or None)
    ("Montserrat[wght].ttf", "Montserrat", 800),
    ("Nunito[wght].ttf", "Nunito", 850),
    ("Poppins-ExtraBold.ttf", "Poppins", None),
    ("Anton-Regular.ttf", "Anton", None),
]


def rename(font: TTFont, family: str, bold: bool) -> None:
    style = "Bold" if bold else "Regular"
    names = font["name"]
    for rec in list(names.names):
        if rec.nameID in (16, 17, 21, 22, 25):
            names.removeNames(nameID=rec.nameID)
    for nid, value in ((1, family), (2, style), (4, f"{family} {style}" if bold else family), (6, f"{family}-{style}")):
        names.setName(value, nid, 3, 1, 0x409)
        names.setName(value, nid, 1, 0, 0)
    os2 = font["OS/2"]
    if bold:
        os2.usWeightClass = 700
        os2.fsSelection = (os2.fsSelection | 0x20) & ~0x40   # BOLD on, REGULAR off
        font["head"].macStyle |= 1
    if "STAT" in font:
        del font["STAT"]


def main(src: Path) -> None:
    for name, family, wght in JOBS:
        font = TTFont(src / name)
        if wght is not None:
            font = instantiateVariableFont(font, {"wght": wght})
        bold = family != "Anton"   # Anton has one heavy weight; libass emboldens it if asked
        rename(font, family, bold)
        font.save(OUT / f"{family}.ttf")
        print("wrote", OUT / f"{family}.ttf")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
