# Mercusoar: STACK 2026 Final Day deck

The pitch deck for [Mercusoar](https://github.com/Jonathanjeheskiel/Mercusoar), team jonathanfurry, BINUS University. STACK 2026 by GDGoC ITB, Case 1: Smarter Campus and Learning.

Each slide is a 1920×1080 HTML section. Every number on a slide comes from `js/data.js`, which notes its source.

## Build

Needs Node.js 20+ and Python 3 with Playwright (`pip install playwright && playwright install chromium`).

```bash
npm install
node scripts/qr.mjs                         # QR codes in assets/qr
python scripts/qr_render.py && node scripts/qr_verify.mjs   # check every QR decodes to its URL
python scripts/export.py                    # out/deck.pdf, out/png/, out/contact.jpg, plus rule checks
pip install imageio-ffmpeg==0.6.0
python scripts/record.py                    # out/video/slide-05, -07, -11.mp4 for Canva
pip install fonttools==4.67.0 brotli==1.1.0 pymupdf
python scripts/static_fonts.py              # once: static fonts so Canva gets editable text
python scripts/export.py --canva            # out/deck-canva.pdf
python scripts/pptx_export.py               # out/deck-editable.pptx, editable in Canva
```

The design system (palette roles, type scale, signature element, line rules) is in `DECK.md`.
Design check: `python <deck-design skill>/scripts/check_deck.py index.html --density judged`
(contrast, text sizes, words per slide, decorative lines, blur-test sheet). Current result: 0 errors.

## Canva

For a version the team can edit, use the PowerPoint:

```bash
python scripts/pptx_export.py               # out/deck-editable.pptx
```

In Canva: Create a design > Import file, pick `deck-editable.pptx`. Every text is a real text box,
plain panels and bars are shapes, and photos, screenshots, QR codes and drawings are separate
pictures. What can't be rebuilt as a shape (gradients, small chart details) sits in a picture behind
or above the panels. Speaker notes come along. The animations on slides 5, 7 and 11 arrive as their
final frame; the recordings in `out/video` can be dropped onto those slides.

The older route, `export.py --canva`, makes a PDF whose text Canva splits line by line.

## Present

Open `index.html?present` in a browser: one slide at a time, arrow keys or space to move, R to replay the animation on slides 5, 7 and 11. Without `?present` the page shows every slide as a still, which is what the PDF uses.

`scripts/export.py` also checks the competition rules: no more than 15 counted slides (cover and appendix excluded), both the STACK 2026 and GDGoC ITB logos on every slide, and nothing spilling outside the slide.

The lighthouse renders come from the [Mercusoar website](https://mercusoar-web.vercel.app)'s three.js scene (`scripts/shots_hd.py`, run against the site's dev server).

## Layout

```
index.html        all slides
css/tokens.css    palette and type, shared with the app and website
css/deck.css      slide frame and layouts
js/data.js        every number, with its source
js/deck.js        frame, logos and charts built from data.js
js/motion.js      slide 5, 7 and 11 animations, present mode
scripts/          QR codes, renders, export
```
