"""Export the deck: out/deck.pdf, out/png/slide-NN.png, out/contact.jpg, plus rule checks.

python scripts/export.py            # everything
python scripts/export.py --png      # PNGs and checks only (faster while designing)
Checks: counted slides <= 15, both logos on every slide, no element spilling outside 1920x1080,
fonts loaded, no missing images.
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
PNG = OUT / "png"
PNG.mkdir(parents=True, exist_ok=True)
only_png = "--png" in sys.argv

CHECK_JS = """
() => {
  const problems = [];
  const slides = [...document.querySelectorAll('.slide')];
  const counted = slides.filter(s => (s.dataset.kind || 'counted') === 'counted').length;
  if (counted > 15) problems.push(`counted slides: ${counted} (limit 15)`);
  slides.forEach((s, i) => {
    const r = s.getBoundingClientRect();
    if (!s.querySelector('.logo-stack') || !s.querySelector('.logo-gdgoc')) problems.push(`slide ${i+1}: logo missing`);
    s.querySelectorAll('*').forEach(n => {
      if (n.closest('.bg') || n.classList.contains('bg') || n.closest('[data-bleed]')) return;
      const b = n.getBoundingClientRect();
      if (b.width === 0 || b.height === 0) return;
      if (b.left < r.left - 1 || b.top < r.top - 1 || b.right > r.right + 1 || b.bottom > r.bottom + 1)
        problems.push(`slide ${i+1}: <${n.tagName.toLowerCase()} class="${n.className.baseVal ?? n.className}"> outside the slide`);
      if (n.scrollWidth > n.clientWidth + 2 && getComputedStyle(n).overflow === 'hidden' && n.clientWidth > 0 && !n.classList.contains('slide'))
        problems.push(`slide ${i+1}: text clipped in <${n.tagName.toLowerCase()} class="${n.className}">`);
    });
    s.querySelectorAll('img').forEach(im => { if (!im.complete || im.naturalWidth === 0) problems.push(`slide ${i+1}: image not loaded ${im.getAttribute('src')}`); });
  });
  const fonts = [...document.fonts].filter(f => f.status !== 'loaded' && f.status !== 'unloaded').map(f => f.family);
  if (fonts.length) problems.push('fonts not loaded: ' + fonts.join(', '));
  return { total: slides.length, counted, problems };
}
"""

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    pg.goto((ROOT / "index.html").as_uri(), wait_until="networkidle")
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(400)
    res = pg.evaluate(CHECK_JS)
    print(f"slides: {res['total']} total, {res['counted']} counted")
    for pr in res["problems"]:
        print("  CHECK:", pr)
    if not res["problems"]:
        print("  checks passed")

    for old in PNG.glob("slide-*.png"):
        old.unlink()
    slides = pg.query_selector_all(".slide")
    for i, s in enumerate(slides, 1):
        s.screenshot(path=str(PNG / f"slide-{i:02d}.png"))
    if not only_png:
        pg.emulate_media(media="print")
        pg.pdf(path=str(OUT / "deck.pdf"), width="1920px", height="1080px", print_background=True, prefer_css_page_size=True)
        print("pdf:", OUT / "deck.pdf")
    b.close()

# contact sheet, 3 across
files = sorted(PNG.glob("slide-*.png"))
if files:
    tw, th = 640, 360
    cols = 3
    rows = (len(files) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw + (cols - 1) * 8, rows * th + (rows - 1) * 8), (40, 40, 40))
    for i, f in enumerate(files):
        im = Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS)
        sheet.paste(im, ((i % cols) * (tw + 8), (i // cols) * (th + 8)))
    sheet.save(OUT / "contact.jpg", quality=85)
    print("png:", len(files), "slides ->", PNG)
