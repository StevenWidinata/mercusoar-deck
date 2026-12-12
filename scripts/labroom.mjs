// A scale model of one BINUS computer lab, the way the app's Lab Chart lays it out:
// 40 PCs in 5 rows of 8, PC 1 (front assistant) and PC 40 (back assistant).
// node scripts/labroom.mjs before   ->  assets/figures/lab-before.svg  (one raised hand, three silent)
// node scripts/labroom.mjs after    ->  assets/figures/lab-after.svg   (private Flares, assistant on the way)
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as k from './vendor/iso-kit.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MODE = process.argv[2] === 'after' ? 'after' : 'before';
const W = 1200, H = 760;

const COLS = 8, ROWS = 5, DX = 46, DY = 60, AISLE = 26;
const seatX = (c) => c * DX + (c >= 4 ? AISLE : 0);
const seatY = (r) => r * DY;
const pcOf = (r, c) => r * COLS + c + 1;

// Who is stuck. Before: PC 19 raises a hand, 12, 30 and 35 stay silent (3 in 4).
// After: the same four send Flares; nobody's hand is up, the front assistant walks to the oldest.
const STUCK = new Set([19, 12, 30, 35]);
const RAISED = MODE === 'before' ? 19 : null;
const OLDEST = 12;
const ASSIST = new Set([1, 40]);

const ROOM = { x: -34, y: -78, w: seatX(COLS - 1) + 38 + 68, d: seatY(ROWS - 1) + 52 + 112, r: 12 };
const WALL_Y = -64;

const P = k.fitProjection(
  [...k.boxCorners(ROOM, -16, 0), [ROOM.x, WALL_Y, 92], [ROOM.x + ROOM.w, WALL_Y, 92]],
  W, H, { pad: 26, azimuth: 52, elevation: 32 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const poly = (pts, cls) => `<path class="${cls}" d="M${pts.map((p) => at(p).map((v) => v.toFixed(1)).join(' ')).join('L')}Z"/>`;
const depth = (x, y) => k.depthOf([x, y, 0], P);

// ---------- plinth, floor and front wall ----------
function plinth() {
  const out = [`<path class="iso-halo" d="${k.haloOf(ROOM, -16, 16, P)}"/>`];
  for (const [x, y] of k.corners(ROOM, 26).sort((a, b) => depth(...a) - depth(...b))) {
    out.push(S(k.cylinder(x, y, 9, -16, 4, P, 24), { tone: 'lo' }));
  }
  out.push(S(k.slabOf(ROOM, -12, 12, P, 8, 1.4), { tone: 'mid' }));
  // floor tiles, 30-unit grid, inset from the plinth edge
  const inner = k.insetPlan(ROOM, 10);
  out.push(L(k.planOutline(inner, 0, P), { tone: 'lo' }));
  const lines = [];
  for (let x = inner.x + 30; x < inner.x + inner.w - 4; x += 30) lines.push(k.lineOnTop([x, inner.y], [x, inner.y + inner.d], 0, P));
  for (let y = inner.y + 30; y < inner.y + inner.d - 4; y += 30) lines.push(k.lineOnTop([inner.x, y], [inner.x + inner.w, y], 0, P));
  out.push(L(lines.join(''), { tone: 'faint' }));
  // label plate on the near edge, with three rule lines standing for printed text
  const lp = { x: ROOM.x + ROOM.w - 128, y: ROOM.y + ROOM.d - 22, w: 96, d: 12, r: 1.5 };
  out.push(S(k.slabOf(lp, 0, 0.8, P, 3), { tone: 'lo', crease: 'none' }));
  out.push(L([0, 1, 2].map((i) => k.lineOnTop([lp.x + 6, lp.y + 3 + i * 3], [lp.x + (i === 2 ? 52 : 84), lp.y + 3 + i * 3], 0.8, P)).join(''), { tone: 'mid', free: true }));
  out.push(D(k.corners(ROOM, 8).map(([x, y]) => at([x, y, 0])), { size: 0.9, tone: 'mid' }));
  return out.join('');
}

function frontWall() {
  const out = [];
  const wall = { x: ROOM.x + 10, y: WALL_Y - 6, w: ROOM.w - 20, d: 6, r: 1 };
  out.push(S(k.slabOf(wall, 0, 88, P, 2, 0.6), { tone: 'mid' }));
  // projector screen on the wall's face, and its case on top
  const sx0 = seatX(2) - 6, sx1 = seatX(5) + 44, fy = WALL_Y + 0.2;
  out.push(poly([[sx0, fy, 30], [sx1, fy, 30], [sx1, fy, 80], [sx0, fy, 80]], 'lab-projector'));
  out.push(S(k.slabOf({ x: sx0 - 4, y: WALL_Y, w: sx1 - sx0 + 8, d: 4, r: 1 }, 80, 4, P, 2), { tone: 'mid' }));
  if (MODE === 'after') {
    // Explain at the front: the question, never the PC number
    const rule = (x0, x1, z, cls) => { const a = at([x0, fy + 0.1, z]), b = at([x1, fy + 0.1, z]); return `<path class="${cls}" d="M${a.join(' ')}L${b.join(' ')}"/>`; };
    out.push(rule(sx0 + 14, sx0 + 40, 70, 'lab-proj-kicker'));
    out.push(rule(sx0 + 14, sx1 - 30, 60, 'lab-proj-line'), rule(sx0 + 14, sx1 - 70, 51, 'lab-proj-line'));
  }
  // whiteboard to the right, with a tray
  const bx0 = seatX(6) + 8, bx1 = seatX(7) + 52;
  out.push(poly([[bx0, fy, 36], [bx1, fy, 36], [bx1, fy, 70], [bx0, fy, 70]], 'lab-board'));
  out.push(S(k.slabOf({ x: bx0, y: WALL_Y, w: bx1 - bx0, d: 3, r: 0.6 }, 34, 2, P, 2), { tone: 'mid' }));
  // door on the left
  const dx0 = ROOM.x + 20, dx1 = dx0 + 26;
  out.push(poly([[dx0, fy, 0], [dx1, fy, 0], [dx1, fy, 62], [dx0, fy, 62]], 'lab-door'));
  out.push(D([at([dx1 - 4, fy, 32])], { size: 1.4, tone: 'hi' }));
  return out.join('');
}

// ---------- one seat: desk, monitor, chair and whoever sits there ----------
function person(cx, cy, { jacket = false, standing = false, hand = false, dim = false } = {}) {
  const out = [];
  const tone = jacket ? 'lab-jacket' : dim ? 'lab-person-dim' : 'lab-person';
  const z0 = standing ? 0 : 17;
  if (standing) {
    for (const dx of [-2.6, 2.6]) out.push(`<g class="${tone}">${S(k.cylinder(cx + dx, cy, 2.4, 0, 22, P, 14), { tone: 'mid', crease: 'none' })}</g>`);
  }
  const torsoZ = standing ? 22 : z0;
  const torsoH = standing ? 22 : 17;
  out.push(`<g class="${tone}">${S(k.cylinder(cx, cy, 6.2, torsoZ, torsoH, P, 22, 0.6), { tone: 'mid' })}</g>`);
  const headZ = torsoZ + torsoH + 1.5;
  out.push(`<g class="lab-head">${S(k.cylinder(cx, cy, 4.3, headZ, 8, P, 20, 0.6), { tone: 'mid' })}</g>`);
  if (hand) {
    const sh = at([cx + 4.5, cy - 1, torsoZ + torsoH - 2]);
    const tip = at([cx + 7.5, cy - 3, headZ + 26]);
    out.push(`<path class="lab-hand" d="M${sh.join(' ')}L${tip.join(' ')}"/><circle class="lab-hand-dot" cx="${tip[0]}" cy="${tip[1]}" r="6"/>`);
  }
  return out.join('');
}

function seat(r, c) {
  const pc = pcOf(r, c);
  const x = seatX(c), y = seatY(r);
  const out = [];
  // desk: two side panels and a top
  for (const px of [x + 1, x + 35]) out.push(S(k.slabOf({ x: px, y: y + 1, w: 2, d: 14, r: 0.3 }, 0, 24, P, 2), { tone: 'lo', crease: 'none' }));
  out.push(S(k.slabOf({ x, y, w: 38, d: 16, r: 1.2 }, 24, 2.4, P, 3, 0.4), { tone: 'mid' }));
  // PC tower under the desk, with its power light
  out.push(S(k.slabOf({ x: x + 27, y: y + 2, w: 7, d: 12, r: 0.6 }, 0, 17, P, 2, 0.3), { tone: 'lo' }));
  out.push(D([at([x + 34, y + 4, 14])], { size: 0.9, tone: ASSIST.has(pc) ? 'hi' : 'mid' }));
  // monitor: foot, neck, panel, screen
  out.push(S(k.slabOf({ x: x + 15, y: y + 3, w: 8, d: 5, r: 1 }, 26.4, 0.8, P, 2), { tone: 'lo', crease: 'none' }));
  out.push(S(k.slabOf({ x: x + 18, y: y + 4, w: 2, d: 1.6, r: 0.3 }, 27.2, 4, P, 2), { tone: 'lo', crease: 'none' }));
  out.push(S(k.slabOf({ x: x + 7, y: y + 3.4, w: 24, d: 1.8, r: 0.4 }, 30.6, 16, P, 2), { tone: 'mid', crease: 'none' }));
  const state = ASSIST.has(pc) ? 'assist' : STUCK.has(pc) ? (MODE === 'after' || pc !== RAISED ? 'stuck' : 'stuck') : 'work';
  const fy = y + 5.25;
  out.push(poly([[x + 8.2, fy, 31.8], [x + 29.8, fy, 31.8], [x + 29.8, fy, 45.4], [x + 8.2, fy, 45.4]], `lab-screen lab-screen-${state}`));
  if (MODE === 'after' && STUCK.has(pc)) {
    // the Flare on the student's own screen: a small amber card, visible only here
    out.push(poly([[x + 11, fy + 0.05, 34], [x + 27, fy + 0.05, 34], [x + 27, fy + 0.05, 40], [x + 11, fy + 0.05, 40]], 'lab-flare-card'));
  }
  // keyboard
  out.push(S(k.slabOf({ x: x + 10, y: y + 9, w: 18, d: 5, r: 0.6 }, 26.4, 0.7, P, 2), { tone: 'lo', crease: 'none' }));
  // chair: base, post, seat; person; backrest
  const cx = x + 19, cy = y + 30;
  out.push(S(k.cylinder(cx, cy, 6.4, 0, 1.2, P, 18), { tone: 'lo', crease: 'none' }));
  out.push(S(k.cylinder(cx, cy, 1.1, 1.2, 13.8, P, 10), { tone: 'lo', crease: 'none' }));
  out.push(S(k.cylinder(cx, cy, 7, 15, 2, P, 22, 0.4), { tone: 'mid' }));
  const occupied = pc !== 1; // the front assistant is the one walking
  if (occupied) {
    out.push(person(cx, cy - 1, { jacket: ASSIST.has(pc), hand: pc === RAISED, dim: !STUCK.has(pc) && !ASSIST.has(pc) }));
  }
  out.push(S(k.slabOf({ x: cx - 7, y: cy + 6.5, w: 14, d: 2.2, r: 0.8 }, 17, 15, P, 3, 0.4), { tone: 'mid' }));
  return { depth: depth(x + 19, y + 20), svg: out.join('') };
}

// ---------- the front assistant on the move, and the walk ----------
function walker() {
  // From PC 1 along the first walkway, down the centre aisle, then along the target's row.
  // Before: towards the raised hand (PC 19). After: towards the oldest Flare (PC 12).
  const aisleX = seatX(3) + 38 + (seatX(4) - seatX(3) - 38) / 2;
  const row = MODE === 'before' ? 2 : 1;
  const col = MODE === 'before' ? 2 : 3;
  const gap = (r) => seatY(r) + 47;
  const route = [[seatX(0) + 19, gap(0)], [aisleX, gap(0)], [aisleX, gap(row)], [seatX(col) + 30, gap(row)]];
  const pts = route.map(([x, y]) => at([x, y, 0.3]));
  const path = `<path class="lab-walk" d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}"/>`;
  const mid = [aisleX, (gap(0) + gap(row)) / 2 + 4];
  return { path, who: { depth: depth(mid[0], mid[1]), svg: person(mid[0], mid[1], { jacket: true, standing: true }) } };
}

const seats = [];
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) seats.push(seat(r, c));
const w = walker();
seats.push(w.who);
seats.sort((a, b) => a.depth - b.depth);

const CSS = `
  .iso{--anatomy-paper:#0d2747;--anatomy-face:#12315a;--anatomy-top:#173a66;
    --anatomy-shade-0:#081a31;--anatomy-shade-1:#0a1f3a;--anatomy-shade-2:#0c2443;--anatomy-shade-3:#0f2a4d;
    --anatomy-lit-top:#ffd479;--anatomy-lit-shade:#d9a43a;
    --anatomy-hi:#c7d5e6;--anatomy-mid:#4f6d90;--anatomy-lo:#2b4769;--anatomy-faint:#1a3456;--anatomy-lit:#ffc857;
    --anatomy-halo:#01060d;--anatomy-halo-opacity:.85;--anatomy-dot:#eef3f8;--anatomy-weight:.75px}
  .lab-projector{fill:#22507f;stroke:#4f6d90;stroke-width:.75}
  .lab-board{fill:#2a5784;stroke:#4f6d90;stroke-width:.75}
  .lab-door{fill:#0a2140;stroke:#2b4769;stroke-width:.75}
  .lab-screen{stroke:#081a31;stroke-width:.6}
  .lab-screen-work{fill:#1d4a78}
  .lab-screen-stuck{fill:#c89128}
  .lab-screen-assist{fill:#13a89e}
  .lab-flare-card{fill:#ffc857}
  .lab-person .iso-fill,.lab-person .iso-top{fill:#5d7896}.lab-person .iso-shade{fill:#4a6483}
  .lab-person-dim .iso-fill,.lab-person-dim .iso-top{fill:#36507a}.lab-person-dim .iso-shade{fill:#2c4468}
  .lab-jacket .iso-fill,.lab-jacket .iso-top{fill:#2f7fd6}.lab-jacket .iso-shade{fill:#2468b4}
  .lab-head .iso-fill,.lab-head .iso-top{fill:#c9d6e5}.lab-head .iso-shade{fill:#a9b9cc}
  .lab-hand{stroke:#ffc857;stroke-width:6;stroke-linecap:round;fill:none}
  .lab-hand-dot{fill:#ffc857}
  .lab-proj-kicker{stroke:#ffc857;stroke-width:2.4;stroke-linecap:round}
  .lab-proj-line{stroke:#eef3f8;stroke-width:4.4;stroke-linecap:round}
  .lab-walk{fill:none;stroke:#8fc0f0;stroke-width:3.4;stroke-dasharray:.01 9;stroke-linecap:round}
`;

const label = MODE === 'before'
  ? 'A model of a BINUS computer lab: 40 PCs in five rows of eight, a projector at the front, and two lab assistants in blue jackets at PC 1 and PC 40. One stuck student raises a hand, three other stuck students stay silent at their amber screens, and the front assistant walks over.'
  : 'The same lab with Mercusoar: four stuck students each have a small amber Flare on their own screen, no hands are raised, and the front assistant walks to the oldest Flare.';

const svg = k.figureSvg({
  width: W, height: H, standalone: 'dark', label,
  body: [`<style>${CSS}</style>`, plinth(), frontWall(), w.path, ...seats.map((s) => s.svg)],
});
mkdirSync(join(ROOT, 'assets', 'figures'), { recursive: true });
const file = join(ROOT, 'assets', 'figures', `lab-${MODE}.svg`);
writeFileSync(file, svg);
console.log('wrote', file, Math.round(svg.length / 1024), 'KB');
