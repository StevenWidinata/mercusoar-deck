"""Export the deck: out/deck.pdf, out/png/slide-NN.png, out/contact.jpg, plus rule checks.

python scripts/export.py            # everything
python scripts/export.py --png      # PNGs and checks only (faster while designing)
python scripts/export.py --canva    # out/deck-canva.pdf with static fonts, so Canva imports editable text
                                    # (run scripts/static_fonts.py once first)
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
canva = "--canva" in sys.argv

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
    if canva:
        pg.add_style_tag(content=(ROOT / "css" / "canva.css").read_text(encoding="utf-8").replace("../", ""))
        pg.wait_for_load_state("networkidle")
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(400)
        # Detailed SVG drawings become hundreds of shapes in Canva; swap each for a PNG of itself.
        heavy = pg.evaluate("""() => [...document.querySelectorAll('.slide svg')].filter(v =>
            !v.parentElement.closest('svg') && v.querySelectorAll('path,rect,circle,line,polyline,polygon,ellipse,text').length > 25
          ).map((v, i) => { v.dataset.raster = i; return i; })""")
        import base64
        for i in heavy:
            el = pg.query_selector(f'svg[data-raster="{i}"]')
            png = base64.b64encode(el.screenshot(omit_background=True, scale="device")).decode()
            pg.evaluate("""([i, png]) => { const v = document.querySelector(`svg[data-raster="${i}"]`);
              const r = v.getBoundingClientRect(); const im = new Image(); im.src = 'data:image/png;base64,' + png;
              const cs = getComputedStyle(v); im.style.cssText = `width:${r.width}px;height:${r.height}px;display:${cs.display === 'inline' ? 'inline-block' : cs.display};position:${cs.position};left:${cs.left};top:${cs.top};right:${cs.right};bottom:${cs.bottom};margin:${cs.margin};vertical-align:top`;
              im.alt = ''; v.replaceWith(im); }""", [i, png])
        # SVG files in <img> (QR codes, figures) also arrive as one shape per module; screenshot them too.
        imgs = pg.evaluate("""() => [...document.querySelectorAll('.slide img')].filter(m => /\\.svg$/i.test(m.getAttribute('src') || ''))
          .map((m, i) => { m.dataset.raster = 'i' + i; return 'i' + i; })""")
        for i in imgs:
            el = pg.query_selector(f'img[data-raster="{i}"]')
            png = base64.b64encode(el.screenshot(scale="device")).decode()
            pg.evaluate("([i, png]) => { document.querySelector(`img[data-raster=\"${i}\"]`).src = 'data:image/png;base64,' + png; }", [i, png])
        pg.wait_for_timeout(300)
        print("rasterised svgs:", len(heavy), "svg images:", len(imgs))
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
    if canva:
        pg.emulate_media(media="print")
        pg.pdf(path=str(OUT / "deck-canva.pdf"), width="1920px", height="1080px", print_background=True, prefer_css_page_size=True)
        print("pdf:", OUT / "deck-canva.pdf")
    elif not only_png:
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
