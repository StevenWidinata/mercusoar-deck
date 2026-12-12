"""Rasterise each QR SVG at a big and a small size, for the jsQR scan check."""
from pathlib import Path
from playwright.sync_api import sync_playwright
qr = Path(__file__).resolve().parent.parent / "assets" / "qr"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    for svg in sorted(qr.glob("*.svg")):
        for px in (600, 180):
            pg.set_viewport_size({"width": px, "height": px})
            inline = svg.read_text(encoding="utf-8").replace("<svg ", f"<svg width='{px}' height='{px}' ", 1)
            pg.set_content(f"<body style='margin:0'>{inline}</body>")
            pg.wait_for_timeout(150)
            pg.screenshot(path=str(qr / f"_{svg.stem}-{px}.png"))
    b.close()
