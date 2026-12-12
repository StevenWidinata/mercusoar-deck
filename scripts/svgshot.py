"""Screenshot a standalone SVG on the deck background: python scripts/svgshot.py in.svg out.png [w] [h]"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
src, dst = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv) > 3 else 1200
h = int(sys.argv[4]) if len(sys.argv) > 4 else 760
svg = Path(src).read_text(encoding="utf-8")
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": w, "height": h})
    pg.set_content(f'<body style="margin:0;background:#071a33">{svg}</body>'); pg.wait_for_timeout(200)
    pg.screenshot(path=dst); b.close()
