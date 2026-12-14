"""Make static instances of the variable deck fonts, for the Canva PDF.

Chrome writes variable fonts into a PDF as Type 3 fonts: every glyph becomes a vector path,
so Canva's PDF import sees tens of thousands of shapes instead of editable text.
Static TrueType instances embed as real text. Run once; export.py --canva uses them.

pip install fonttools==4.67.0 brotli==1.1.0
python scripts/static_fonts.py
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "fonts"
OUT = SRC / "static"
OUT.mkdir(exist_ok=True)

# (source, output stem, axis values)
JOBS = []
for w in (600, 700, 800):
    for wd in (75, 94):
        JOBS.append(("bricolage", f"bricolage-{w}-w{wd}", {"wght": w, "wdth": wd, "opsz": 96}))
for w in (400, 500, 600, 700):
    JOBS.append(("instrument", f"instrument-{w}", {"wght": w, "wdth": 100}))
    JOBS.append(("instrument-italic", f"instrument-italic-{w}", {"wght": w, "wdth": 100}))

for src, stem, axes in JOBS:
    f = TTFont(SRC / f"{src}.woff2")
    inst = instantiateVariableFont(f, axes, updateFontNames=False)
    inst.flavor = None
    fam = "Bricolage Grotesque" if src == "bricolage" else "Instrument Sans"
    if src == "bricolage" and axes["wdth"] < 90:
        fam += " Condensed"
    style = {400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold"}[axes["wght"]]
    if "italic" in src:
        style = "Italic" if style == "Regular" else style + " Italic"
    nm = inst["name"]
    for rec in list(nm.names):
        if rec.nameID in (1, 2, 3, 4, 6, 16, 17):
            nm.removeNames(nameID=rec.nameID)
    ps = (fam + "-" + style).replace(" ", "")
    for nid, val in ((1, fam + (" " + style if style not in ("Regular", "Bold", "Italic", "Bold Italic") else "")),
                     (2, style if style in ("Regular", "Bold", "Italic", "Bold Italic") else "Regular"),
                     (3, ps), (4, fam + " " + style), (6, ps), (16, fam), (17, style)):
        nm.setName(val, nid, 3, 1, 0x409)
        nm.setName(val, nid, 1, 0, 0)
    inst.save(OUT / f"{stem}.ttf")
    print(stem)
