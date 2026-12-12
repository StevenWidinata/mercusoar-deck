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
```

`scripts/export.py` also checks the competition rules: no more than 15 counted slides (cover and appendix excluded), both the STACK 2026 and GDGoC ITB logos on every slide, and nothing spilling outside the slide.

The lighthouse renders come from the [Mercusoar website](https://mercusoar-web.vercel.app)'s three.js scene (`scripts/shots_hd.py`, run against the site's dev server).

## Layout

```
index.html        all slides
css/tokens.css    palette and type, shared with the app and website
css/deck.css      slide frame and layouts
js/data.js        every number, with its source
js/deck.js        frame, logos and charts built from data.js
scripts/          QR codes, renders, export
```
