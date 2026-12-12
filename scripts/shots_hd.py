"""High-res hero renders: the lighthouse, and the lighthouse after a Flare is sent (click on the water)."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:5199"
OUT = Path(__file__).resolve().parent.parent / "assets" / "renders" / "src"
HIDE = "main, .nav, .footer, .skip, [class*='hint'], [class*='play'] { visibility:hidden !important } .stage::after{opacity:0 !important}"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for mode in ["top", "footer"]:
        pg = b.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=2)
        pg.goto(URL, wait_until="networkidle"); pg.wait_for_selector(".stage--ready", timeout=90000)
        pg.add_style_tag(content=HIDE)
        if mode == "footer":
            pg.keyboard.press("End"); pg.wait_for_timeout(6000)
        else:
            pg.wait_for_timeout(3000)
        pg.screenshot(path=str(OUT / f"hd-{mode}.png")); print("hd", mode)
        # send Flares by clicking the water, then let the beam turn to find them
        for x, y in [(560, 900), (1500, 960)] if mode == "top" else [(420, 930), (900, 1000)]:
            pg.mouse.click(x, y); pg.wait_for_timeout(900)
        pg.wait_for_timeout(2500)
        pg.screenshot(path=str(OUT / f"hd-{mode}-flare.png")); print("hd flare", mode)
        pg.close()
    b.close()
