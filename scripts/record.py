"""Record the animated slides as MP4 for Canva: out/video/slide-05.mp4, slide-07.mp4, slide-11.mp4.

python scripts/record.py            # all three
python scripts/record.py 11         # one slide

Frame by frame, not a screen recording: the page clock is faked and every CSS transition is paused
and stepped by hand, so each frame is exact and the text stays sharp. Each video is cropped to the
part of the slide that moves; the crop box is printed so the video can sit on the same spot in Canva.
"""
import shutil, subprocess, sys
from pathlib import Path
import imageio_ffmpeg
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out" / "video"
OUT.mkdir(parents=True, exist_ok=True)
FPS = 30

# slide page number -> (seconds to record, crop box x, y, w, h in slide pixels)
JOBS = {
    5: (8.5, (0, 270, 1920, 740)),
    7: (12.5, (0, 250, 1920, 770)),
    11: (29.0, (96, 410, 1728, 520)),
}

STEP_JS = """
(dt) => {
  window.__seen = window.__seen || new Map();
  for (const a of document.getAnimations()) {
    if (!window.__seen.has(a)) { a.pause(); window.__seen.set(a, 0); }
    const t = window.__seen.get(a) + dt;
    window.__seen.set(a, t);
    a.currentTime = t;
  }
}
"""

def record(pg, secs, box):
    frames = OUT / f"_frames-{pg:02d}"
    shutil.rmtree(frames, ignore_errors=True)
    frames.mkdir()
    x, y, w, h = box
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": 1920, "height": 1080})
        page.clock.install()
        page.goto((ROOT / "index.html").as_uri() + f"?play={pg}&solo", wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        dt = 1000 / FPS
        n = int(secs * FPS)
        for i in range(n):
            page.clock.run_for(int(round(dt)))
            page.evaluate(STEP_JS, dt)
            page.screenshot(path=str(frames / f"f{i:05d}.png"), clip={"x": x, "y": y, "width": w, "height": h})
        b.close()
    out = OUT / f"slide-{pg:02d}.mp4"
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run([ff, "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(frames / "f%05d.png"),
                    "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)], check=True)
    shutil.rmtree(frames)
    print(f"slide {pg}: {out.name}, {secs}s, crop x={x} y={y} w={w} h={h}")

if __name__ == "__main__":
    pick = [int(a) for a in sys.argv[1:]] or list(JOBS)
    for pg in pick:
        record(pg, *JOBS[pg])
