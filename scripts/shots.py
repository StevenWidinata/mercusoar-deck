"""Render the website's 3D night sea (lighthouse, water, fish) at slide size.

Run while the website dev server is up:  python scripts/shots.py http://localhost:5199
Hides every piece of page UI with injected CSS, so only the WebGL canvas is captured.
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5199"
OUT = Path(__file__).resolve().parent.parent / "assets" / "renders"
OUT.mkdir(parents=True, exist_ok=True)

HIDE = """
  main, .nav, .footer, .skip, .hint, [class*="hint"], [class*="play"] { visibility: hidden !important; }
  .stage::after { opacity: 0 !important; }
"""

SECTIONS = ["top", "problem", "how", "rules", "download", "makers", "competition"]

with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1, reduced_motion="reduce")
    page.goto(URL, wait_until="networkidle")
    page.wait_for_selector(".stage--ready", timeout=60000)
    page.add_style_tag(content=HIDE)
    for name in SECTIONS:
        page.evaluate(f"document.getElementById('{name}')?.scrollIntoView({{block:'center'}})")
        page.wait_for_timeout(2500)
        page.screenshot(path=str(OUT / f"sea-{name}.png"))
        print("shot", name)
    # footer (last camera shot)
    page.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
    page.wait_for_timeout(2500)
    page.screenshot(path=str(OUT / "sea-footer.png"))
    browser.close()
