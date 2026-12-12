// Decode every rendered QR PNG with jsQR and compare with its target URL. Exit 1 on any mismatch.
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TARGETS } from './qr.mjs';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'qr');
let bad = 0;
for (const f of readdirSync(dir).filter((f) => f.startsWith('_') && f.endsWith('.png'))) {
  const name = f.slice(1).split('-')[0];
  const png = PNG.sync.read(readFileSync(join(dir, f)));
  const res = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
  const ok = res && res.data === TARGETS[name];
  if (!ok) bad++;
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${f}  ${res ? res.data : '(no code found)'}`);
}
process.exit(bad ? 1 : 0);
