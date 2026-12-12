// Custom Mercusoar QR codes: round modules, rounded finder eyes, the lighthouse in the middle.
// Error correction H, and the emblem covers under 8% of the code, so it still scans.
// Run: node scripts/qr.mjs   ->  assets/qr/<name>.svg
import QRCode from 'qrcode';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'assets', 'qr');
mkdirSync(out, { recursive: true });

export const TARGETS = {
  website: 'https://mercusoar-web.vercel.app',
  github: 'https://github.com/Jonathanjeheskiel/Mercusoar',
  prototype: 'https://mercusoar-prototype.vercel.app',
  download: 'https://github.com/Jonathanjeheskiel/Mercusoar/releases/latest',
};

const INK = '#071a33';
const PAPER = '#f7f9fb';
const AMBER = '#ffc857';
const TEAL = '#13a89e';
const QUIET = 3;

// The app's lighthouse mark, drawn on a 32-unit grid (same shapes as the website favicon).
function emblem(x, y, s) {
  const k = s / 32;
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <rect width="32" height="32" rx="7" fill="${INK}"/>
    <defs>
      <linearGradient id="bl" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stop-color="${AMBER}"/><stop offset="1" stop-color="${AMBER}" stop-opacity="0.15"/></linearGradient>
      <linearGradient id="br" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${AMBER}"/><stop offset="1" stop-color="${AMBER}" stop-opacity="0.15"/></linearGradient>
    </defs>
    <path d="M16 7.2 L2.5 3.4 L2.5 11 Z" fill="url(#bl)"/>
    <path d="M16 7.2 L29.5 3.4 L29.5 11 Z" fill="url(#br)"/>
    <rect x="13" y="5" width="6" height="5" rx="1" fill="${AMBER}"/>
    <path d="M14.6 3.4 L16 2 L17.4 3.4 L17.4 5 H14.6 Z" fill="${PAPER}"/>
    <path d="M12 10 H20 L22 27.5 H10 Z" fill="${PAPER}"/>
    <path d="M11.4 15.5 H20.6 L20.95 18.8 H11.05 Z" fill="${TEAL}"/>
    <path d="M10.7 21.8 H21.3 L21.65 25 H10.35 Z" fill="${TEAL}"/>
    <path d="M3.5 29 Q7.75 26.8 12 29 T20 29 T28.5 29" stroke="${TEAL}" stroke-width="2" fill="none" stroke-linecap="round"/>
  </g>`;
}

function finder(x, y) {
  return `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" rx="1.3" fill="none" stroke="${INK}" stroke-width="1"/>
    <rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.7" fill="${INK}"/>`;
}

export function buildSvg(text) {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' });
  const n = qr.modules.size;
  const full = n + QUIET * 2;
  const inFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

  // Emblem box: an odd number of modules, centred, about 26% of the side.
  let box = Math.round(n * 0.26);
  if (box % 2 === 0) box += 1;
  const start = (n - box) / 2;
  const clear = (r, c) => r >= start - 0.5 && r < start + box + 0.5 && c >= start - 0.5 && c < start + box + 0.5;

  // Connected modules: a full square whose corner is rounded only where neither
  // neighbour on that corner is dark, so modules merge into smooth runs with no gaps.
  const on = (r, c) => r >= 0 && c >= 0 && r < n && c < n && qr.modules.get(r, c) && !inFinder(r, c) && !clear(r, c);
  const R = 0.5;
  const dots = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!on(r, c)) continue;
      const x = c + QUIET, y = r + QUIET;
      const up = on(r - 1, c), dn = on(r + 1, c), lf = on(r, c - 1), rt = on(r, c + 1);
      const tl = !up && !lf ? R : 0, tr = !up && !rt ? R : 0, br = !dn && !rt ? R : 0, bl = !dn && !lf ? R : 0;
      dots.push(
        `<path d="M${x + tl} ${y}H${x + 1 - tr}${tr ? `a${tr} ${tr} 0 0 1 ${tr} ${tr}` : ''}V${y + 1 - br}${br ? `a${br} ${br} 0 0 1 ${-br} ${br}` : ''}H${x + bl}${bl ? `a${bl} ${bl} 0 0 1 ${-bl} ${-bl}` : ''}V${y + tl}${tl ? `a${tl} ${tl} 0 0 1 ${tl} ${-tl}` : ''}Z"/>`,
      );
    }
  }
  const pad = 0.6;
  return {
    size: n,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" shape-rendering="geometricPrecision" role="img">
  <rect width="${full}" height="${full}" rx="2.4" fill="${PAPER}"/>
  <g fill="${INK}" stroke="${INK}" stroke-width="0.08" stroke-linejoin="round">${dots.join('')}</g>
  ${finder(QUIET, QUIET)}${finder(QUIET + n - 7, QUIET)}${finder(QUIET, QUIET + n - 7)}
  ${emblem(QUIET + start + pad, QUIET + start + pad, box - pad * 2)}
</svg>`,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  for (const [name, url] of Object.entries(TARGETS)) {
    const { svg, size } = buildSvg(url);
    writeFileSync(join(out, `${name}.svg`), svg);
    console.log(`${name}: ${size}x${size} modules  ${url}`);
  }
}
