"""Export the deck as an editable PowerPoint for Canva: out/deck-editable.pptx

python scripts/pptx_export.py

Every piece of text becomes a real text box (font, size, colour, bold, alignment kept).
Plain coloured boxes (panels, bars, pills) become native shapes. Photos, screenshots, QR codes
and drawings become separate pictures you can move or swap. Anything else (gradients, the
slide background) goes into one background picture per slide, behind everything.
Speaker notes come from speaker-notes.md.

Canva: Create a design > Import file (or drag the .pptx into Canva's home page).
"""
import io
import re
import sys
from pathlib import Path

from lxml import etree
from PIL import Image
from playwright.sync_api import sync_playwright
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.util import Emu, Pt

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "out"
EMU = 6350  # EMU per CSS px: 13.333 in slide / 1920 px
SCALE = 2   # screenshot pixel density

# --------------------------------------------------------------------------- page side
EXTRACT_JS = r"""
(idx) => {
  const slide = document.querySelectorAll('.slide')[idx];
  const S = slide.getBoundingClientRect();
  const rel = (r) => ({ x: r.left - S.left, y: r.top - S.top, w: r.width, h: r.height });
  const parseRGBA = (c) => {
    const m = c && c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const opacityOf = (el) => { let o = 1; for (let n = el; n && n !== document.body; n = n.parentElement) o *= +getComputedStyle(n).opacity; return o; };
  const visible = (el) => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (r.right < S.left || r.left > S.right || r.bottom < S.top || r.top > S.bottom) return false;
    return opacityOf(el) > 0.02;
  };
  const items = [];
  let uid = 0;
  const order = new Map([...slide.querySelectorAll('*')].map((e, i) => [e, i]));
  const tag = (el) => { if (!el.dataset.px) el.dataset.px = idx + '-' + (uid++); return el.dataset.px; };

  // ---- pictures: <img>, top-level <svg>, <canvas>, <video>
  const pics = [...slide.querySelectorAll('img, svg, canvas, video')].filter((el) =>
    !(el.tagName.toLowerCase() === 'svg' && el.parentElement.closest('svg')) && !el.closest('.bg') && visible(el));
  pics.forEach((el) => items.push({ kind: 'pic', id: tag(el), order: order.get(el), box: rel(el.getBoundingClientRect()),
    alt: el.getAttribute('alt') || el.getAttribute('aria-label') || '' }));

  // ---- shapes: elements painted with one solid colour
  const shapes = [];
  slide.querySelectorAll('*').forEach((el) => {
    if (el.closest('svg') || el.classList.contains('bg') || el.closest('.bg')) return;
    if (['IMG', 'CANVAS', 'VIDEO', 'BR'].includes(el.tagName)) return;
    if (!visible(el)) return;
    const cs = getComputedStyle(el);
    if (cs.backgroundImage && cs.backgroundImage !== 'none') return;   // stays in the background picture
    const bg = parseRGBA(cs.backgroundColor);
    const hasBg = bg && bg.a > 0.01;
    const sides = ['Top', 'Right', 'Bottom', 'Left'].map((s) => {
      const w = parseFloat(cs['border' + s + 'Width']); const c = parseRGBA(cs['border' + s + 'Color']);
      return w > 0 && cs['border' + s + 'Style'] !== 'none' && c && c.a > 0.01 ? { w, c } : null;
    });
    if (!hasBg && !sides.some(Boolean)) return;
    if (cs.boxShadow && cs.boxShadow.includes('inset')) return;          // inset accents: keep as picture
    const r = el.getBoundingClientRect();
    const rad = parseFloat(cs.borderTopLeftRadius) || 0;
    const allSides = sides.every(Boolean) && sides.every((s) => s.w === sides[0].w);
    const op = opacityOf(el);
    const sh = { kind: 'shape', id: tag(el), order: order.get(el), box: rel(r), radius: Math.min(rad, r.width / 2, r.height / 2),
      fill: hasBg ? { ...bg, a: bg.a * op } : null,
      outline: allSides ? { ...sides[0].c, a: sides[0].c.a * op, w: sides[0].w } : null,
      lines: allSides ? [] : sides.map((s, i) => s && { side: i, w: s.w, c: { ...s.c, a: s.c.a * op } }).filter(Boolean) };
    shapes.push(sh);
  });
  items.push(...shapes);

  // ---- text: one text box per block of inline text
  const INLINE = new Set(['inline']);
  const fam = (f) => {
    f = f.toLowerCase();
    if (f.includes('bricolage')) return 'Bricolage Grotesque';
    if (f.includes('instrument')) return 'Instrument Sans';
    if (f.includes('mono') || f.includes('consolas') || f.includes('courier')) return 'Roboto Mono';
    return 'Instrument Sans';
  };
  const runStyle = (el) => {
    const cs = getComputedStyle(el);
    const c = parseRGBA(cs.webkitTextFillColor && !cs.webkitTextFillColor.includes('0, 0, 0, 0') ? cs.webkitTextFillColor : cs.color);
    const op = opacityOf(el);
    return { font: fam(cs.fontFamily), size: parseFloat(cs.fontSize), bold: +cs.fontWeight >= 600,
      italic: cs.fontStyle === 'italic', color: c ? { ...c, a: c.a * op } : { r: 255, g: 255, b: 255, a: 1 },
      underline: cs.textDecorationLine.includes('underline'), upper: cs.textTransform === 'uppercase',
      spacing: parseFloat(cs.letterSpacing) || 0 };
  };
  const blocks = [];
  const isInline = (el) => INLINE.has(getComputedStyle(el).display) && !el.matches('svg, img');
  const blockOf = (node) => { let n = node.parentElement; while (n && isInline(n)) n = n.parentElement; return n; };
  const seen = new Set();
  const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.nodeValue.trim()) continue;
    const p = t.parentElement;
    if (!p || p.closest('.bg') || p.closest('style,script')) continue;
    if (p.closest('svg')) {   // SVG text: one box per <text>
      const te = p.closest('text');
      if (!te || seen.has(te) || !visible(te)) continue;
      seen.add(te);
      const cs = getComputedStyle(te);
      const fill = parseRGBA(cs.fill) || { r: 255, g: 255, b: 255, a: 1 };
      const anchor = cs.textAnchor;
      blocks.push({ kind: 'text', box: rel(te.getBoundingClientRect()), align: anchor === 'middle' ? 'center' : anchor === 'end' ? 'right' : 'left',
        lh: parseFloat(cs.fontSize) * 1.15, svg: true,
        runs: [{ text: te.textContent.replace(/\s+/g, ' ').trim(), ...runStyle(te), color: { ...fill, a: fill.a * opacityOf(te) } }] });
      continue;
    }
    const b = blockOf(t);
    if (!b || seen.has(b) || !visible(b)) continue;
    seen.add(b);
    // collect runs from this block's inline content, in order
    const runs = []; const rects = [];
    const walk = (node) => {
      node.childNodes.forEach((c) => {
        if (c.nodeType === 3) {
          let s = c.nodeValue.replace(/\s+/g, ' ');
          if (!s.trim() && !runs.length) return;
          const st = runStyle(c.parentElement);
          if (!visible(c.parentElement)) return;
          runs.push({ text: st.upper ? s.toUpperCase() : s, ...st });
          const rg = document.createRange(); rg.selectNodeContents(c);
          [...rg.getClientRects()].forEach((r) => r.width > 0 && rects.push(r));
        } else if (c.nodeType === 1) {
          if (c.tagName === 'BR') { runs.push({ br: true }); return; }
          if (c.matches('svg, img') || !isInline(c)) return;
          walk(c);
        }
      });
    };
    walk(b);
    // trim whitespace at the ends and around line breaks
    const clean = [];
    runs.forEach((r) => { if (r.br) { clean.push(r); return; } clean.push({ ...r }); });
    for (let i = 0; i < clean.length; i++) {
      if (clean[i].br) continue;
      if (i === 0 || clean[i - 1].br) clean[i].text = clean[i].text.replace(/^\s+/, '');
      if (i === clean.length - 1 || clean[i + 1].br) clean[i].text = clean[i].text.replace(/\s+$/, '');
    }
    const final = clean.filter((r) => r.br || r.text);
    if (!final.some((r) => !r.br) || !rects.length) continue;
    const L = Math.min(...rects.map((r) => r.left)), T = Math.min(...rects.map((r) => r.top));
    const R = Math.max(...rects.map((r) => r.right)), B = Math.max(...rects.map((r) => r.bottom));
    const cs = getComputedStyle(b);
    let lh = parseFloat(cs.lineHeight);
    if (isNaN(lh)) lh = parseFloat(cs.fontSize) * 1.2;
    let align = cs.textAlign;
    if (align === 'start' || align === 'justify') align = 'left';
    if (align === 'end') align = 'right';
    // the block's own width, so long text wraps where the browser wrapped it
    const br = b.getBoundingClientRect();
    const pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0;
    const lines = Math.round((B - T) / lh);
    blocks.push({ kind: 'text', align, lh, lines, wrapW: br.width - pl - pr, wrapL: br.left + pl - S.left,
      box: { x: L - S.left, y: T - S.top, w: R - L, h: B - T }, runs: final });
  }
  items.push(...blocks);
  return items;
}
"""

HIDE_FOR_BG = r"""
(idx) => {
  const slide = document.querySelectorAll('.slide')[idx];
  const st = document.createElement('style'); st.id = 'px-hide';
  st.textContent = `
    .slide[data-pxs="${idx}"] *:not(.bg):not(.bg *) { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }
    .slide[data-pxs="${idx}"] svg text { fill-opacity: 0 !important; stroke-opacity: 0 !important; }
    .slide[data-pxs="${idx}"] [data-pxhide] { visibility: hidden !important; }
    .slide[data-pxs="${idx}"] [data-pxflat] { background-color: transparent !important; border-color: transparent !important; }
  `;
  slide.dataset.pxs = idx;
  document.head.appendChild(st);
}
"""


COUNTERS_JS = r"""
() => {
  const st = document.createElement('style');
  st.textContent = '.px-nobefore::before { content: none !important; }';
  document.head.appendChild(st);
  const props = ['position', 'top', 'left', 'right', 'bottom', 'display', 'alignItems', 'justifyItems', 'justifyContent',
    'width', 'height', 'borderRadius', 'backgroundColor', 'color', 'fontFamily', 'fontSize', 'fontWeight', 'fontStretch',
    'lineHeight', 'zIndex', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'flexShrink', 'textAlign', 'boxShadow'];
  const todo = [];
  document.querySelectorAll('.slide *').forEach((el) => {
    const cs = getComputedStyle(el, '::before');
    if (!cs.content || !cs.content.startsWith('counter(')) return;
    const sib = [...el.parentElement.children].filter((c) => getComputedStyle(c, '::before').content === cs.content);
    const style = {}; props.forEach((k) => { style[k] = cs[k]; });
    todo.push([el, style, sib.indexOf(el) + 1]);
  });
  todo.forEach(([el, style, n]) => {
    const span = document.createElement('span');
    Object.assign(span.style, style);
    span.textContent = String(n);
    el.insertBefore(span, el.firstChild);
    el.classList.add('px-nobefore');
  });
}
"""

# --------------------------------------------------------------------------- pptx side
def set_alpha(color_parent, a):
    """Add <a:alpha> to the srgbClr under a fill/line/run colour element."""
    if a >= 0.995:
        return
    clr = color_parent.find(qn("a:srgbClr"))
    if clr is None:
        return
    al = etree.SubElement(clr, qn("a:alpha"))
    al.set("val", str(int(round(a * 100000))))


def rgb(c):
    return RGBColor(int(c["r"]), int(c["g"]), int(c["b"]))


def px(v):
    return Emu(int(round(v * EMU)))


def add_picture(slide, png_bytes, box, name, alt=""):
    im = Image.open(io.BytesIO(png_bytes))
    buf = io.BytesIO()
    has_alpha = im.mode in ("RGBA", "LA") and im.getextrema()[-1][0] < 250
    if has_alpha:
        im.save(buf, "PNG", optimize=True)
    else:
        im.convert("RGB").save(buf, "JPEG", quality=90)
    buf.seek(0)
    pic = slide.shapes.add_picture(buf, px(box["x"]), px(box["y"]), px(box["w"]), px(box["h"]))
    pic.name = name
    if alt:
        pic._element.nvPicPr.cNvPr.set("descr", alt[:250])
    return pic


def add_shape(slide, it):
    b = it["box"]
    rounded = it["radius"] > 0.5
    shp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE,
                                 px(b["x"]), px(b["y"]), px(b["w"]), px(b["h"]))
    shp.name = "Box"
    shp.shadow.inherit = False
    if rounded:
        shp.adjustments[0] = min(0.5, it["radius"] / min(b["w"], b["h"]))
    if it["fill"]:
        shp.fill.solid()
        shp.fill.fore_color.rgb = rgb(it["fill"])
        set_alpha(shp.fill._xPr.find(qn("a:solidFill")), it["fill"]["a"])
    else:
        shp.fill.background()
    if it["outline"]:
        o = it["outline"]
        shp.line.color.rgb = rgb(o)
        shp.line.width = px(o["w"])
        set_alpha(shp.line._get_or_add_ln().find(qn("a:solidFill")), o["a"])
    else:
        shp.line.fill.background()
    shp.text_frame.text = ""
    # single-side borders: thin rectangles along that side (table row rules)
    for ln in it["lines"]:
        x, y, w, h = b["x"], b["y"], b["w"], b["h"]
        t = ln["w"]
        geo = [(x, y, w, t), (x + w - t, y, t, h), (x, y + h - t, w, t), (x, y, t, h)][ln["side"]]
        r = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, px(geo[0]), px(geo[1]), px(geo[2]), px(max(geo[3], 1)))
        r.name = "Rule"
        r.shadow.inherit = False
        r.fill.solid()
        r.fill.fore_color.rgb = rgb(ln["c"])
        set_alpha(r.fill._xPr.find(qn("a:solidFill")), ln["c"]["a"])
        r.line.fill.background()


def add_text(slide, it):
    b = it["box"]
    runs = it["runs"]
    display = any(r.get("font") == "Bricolage Grotesque" for r in runs if not r.get("br"))
    # Canva's Bricolage is the normal width; the deck uses it narrowed, so give titles room.
    slack = 1.14 if display else 1.04
    x, w = b["x"], b["w"]
    if it.get("lines", 1) > 1 and it.get("wrapW"):
        x, w = it["wrapL"], it["wrapW"] * (1.10 if display else 1.0)
    else:
        w = b["w"] * slack + 4
        if it["align"] == "center":
            x = b["x"] + b["w"] / 2 - w / 2
        elif it["align"] == "right":
            x = b["x"] + b["w"] - w
    x = max(0, x)
    w = min(w, 1920 - x)
    tb = slide.shapes.add_textbox(px(x), px(b["y"]), px(w), px(max(b["h"], it["lh"])))
    tb.name = "Text"
    tf = tb.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = MSO_ANCHOR.TOP
    p = tf.paragraphs[0]
    p.alignment = {"center": PP_ALIGN.CENTER, "right": PP_ALIGN.RIGHT}.get(it["align"], PP_ALIGN.LEFT)
    p.line_spacing = Pt(it["lh"] * 0.5)
    for r in runs:
        if r.get("br"):
            p.add_line_break()
            continue
        run = p.add_run()
        run.text = r["text"]
        f = run.font
        f.name = r["font"]
        k = 0.9 if r["font"] == "Roboto Mono" else 1.0
        f.size = Pt(round(r["size"] * 0.5 * k * 2) / 2)
        f.bold = r["bold"]
        f.italic = r["italic"]
        f.underline = r["underline"] or None
        f.color.rgb = rgb(r["color"])
        rpr = run._r.get_or_add_rPr()
        set_alpha(rpr.find(qn("a:solidFill")), r["color"]["a"])
        if abs(r["spacing"]) > 0.05:
            rpr.set("spc", str(int(round(r["spacing"] * 0.5 * 100))))
        # East Asian / complex script font too, so Canva doesn't fall back
        for t in ("a:latin",):
            el = rpr.find(qn(t))
            if el is not None:
                el.set("typeface", r["font"])


def load_notes():
    text = (ROOT / "speaker-notes.md").read_text(encoding="utf-8")
    notes = {}
    parts = re.split(r"^## ", text, flags=re.M)
    for part in parts[1:]:
        head, _, body = part.partition("\n")
        m = re.match(r"(\d+)\.", head)
        key = int(m.group(1)) if m else head.strip().lower()
        notes[key] = re.sub(r"\*\*(.+?)\*\*", r"\1", body.strip())
    return notes


def main():
    OUT.mkdir(exist_ok=True)
    notes = load_notes()
    prs = Presentation()
    prs.slide_width, prs.slide_height = Emu(1920 * EMU), Emu(1080 * EMU)
    blank = prs.slide_layouts[6]
    counts = []
    with sync_playwright() as pw:
        br = pw.chromium.launch()
        pg = br.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=SCALE)
        pg.goto((ROOT / "index.html").as_uri(), wait_until="networkidle")
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(800)
        # numbered circles drawn with CSS counters have no text to read: turn them into real elements
        pg.evaluate(COUNTERS_JS)
        n = pg.evaluate("document.querySelectorAll('.slide').length")
        meta = pg.evaluate("[...document.querySelectorAll('.slide')].map(s => ({pg: s.dataset.pg || null, kind: s.dataset.kind || 'counted', ap: s.dataset.ap || null}))")
        for i in range(n):
            items = pg.evaluate(EXTRACT_JS, i)
            el = pg.query_selector_all(".slide")[i]
            el.scroll_into_view_if_needed()
            pics = [it for it in items if it["kind"] == "pic"]
            shapes = [it for it in items if it["kind"] == "shape"]
            texts = [it for it in items if it["kind"] == "text"]
            # hide text everywhere on this slide, flatten converted shapes, then shoot pictures one by one
            pg.evaluate(HIDE_FOR_BG, i)
            shots = {}
            for it in pics:   # panels still painted, so each picture keeps the colour it sits on
                h = pg.query_selector(f"[data-px='{it['id']}']")
                shots[it["id"]] = h.screenshot(omit_background=True, animations="disabled")
            pg.evaluate("ids => ids.forEach(id => document.querySelector(`[data-px='${id}']`).setAttribute('data-pxflat',''))",
                        [s["id"] for s in shapes])
            # overlay: whatever the converter couldn't rebuild (gradients, pseudo-elements, inset rings),
            # on a transparent background so it can sit above the native panels
            pg.evaluate("ids => ids.forEach(id => document.querySelector(`[data-px='${id}']`).setAttribute('data-pxhide',''))",
                        [p["id"] for p in pics])
            pg.evaluate("""i => { const st = document.createElement('style'); st.id = 'px-over';
              st.textContent = `html, body { background: transparent !important; }
                .slide[data-pxs="${i}"] { background: transparent !important; box-shadow: none !important; }
                .slide[data-pxs="${i}"] > .bg { visibility: hidden !important; }`;
              document.head.appendChild(st); }""", i)
            over = el.screenshot(omit_background=True, animations="disabled")
            pg.evaluate("document.getElementById('px-over').remove(); document.getElementById('px-hide').remove()")
            pg.evaluate("document.querySelectorAll('[data-pxhide],[data-pxflat]').forEach(e => {e.removeAttribute('data-pxhide'); e.removeAttribute('data-pxflat');})")
            # backdrop: only the slide's own background and its .bg layer
            pg.evaluate("""i => { const st = document.createElement('style'); st.id = 'px-back';
              st.textContent = `.slide[data-pxs="${i}"] > :not(.bg) { visibility: hidden !important; }`;
              document.head.appendChild(st); }""", i)
            bg = el.screenshot(animations="disabled")
            pg.evaluate("document.getElementById('px-back').remove()")

            s = prs.slides.add_slide(blank)
            add_picture(s, bg, {"x": 0, "y": 0, "w": 1920, "h": 1080}, "Background")
            for it in sorted(shapes, key=lambda t: t["order"]):   # document order: outer panels first
                add_shape(s, it)
            ov = Image.open(io.BytesIO(over))
            bbox = ov.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
            if bbox:
                crop = ov.crop(bbox)
                buf = io.BytesIO(); crop.save(buf, "PNG", optimize=True)
                add_picture(s, buf.getvalue(), {"x": bbox[0] / SCALE, "y": bbox[1] / SCALE,
                            "w": (bbox[2] - bbox[0]) / SCALE, "h": (bbox[3] - bbox[1]) / SCALE}, "Details")
            for it in sorted(pics, key=lambda t: t["order"]):
                add_picture(s, shots[it["id"]], it["box"], "Picture", it["alt"])
            for it in texts:
                add_text(s, it)
            m = meta[i]
            key = int(m["pg"]) if m["pg"] else ("cover" if m["kind"] == "cover" else None)
            note = notes.get(key, "")
            if m["pg"] == "15" and "likely questions" in notes:
                note += "\n\nLikely questions\n" + notes["likely questions"]
            if note:
                s.notes_slide.notes_text_frame.text = note
            counts.append((i + 1, len(texts), len(shapes), len(pics)))
            print(f"slide {i + 1:2d}: {len(texts)} text boxes, {len(shapes)} shapes, {len(pics)} pictures", flush=True)
        br.close()
    dest = OUT / "deck-editable.pptx"
    prs.save(dest)
    print("pptx:", dest, f"{dest.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    sys.exit(main())
