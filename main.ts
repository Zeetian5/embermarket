// main.ts — hands Embermarket in: copies game/ and screenshots/ to /output and
// writes /output/dossier.json with the vendored make.fun library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Screenshot gate, measured here so a bad shot fails locally, not on the server:
// 3-4 images, long side <= 1280, short side >= 480, each <= 256 KiB.
function jpegSize(buf: Buffer): { w: number; h: number } | null {
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

function pngSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
}

import { readFileSync } from 'node:fs';

function checkScreenshots(dir: string): string[] {
  const problems: string[] = [];
  if (!existsSync(dir)) return ['screenshots/ is missing'];
  const shots = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} images (need 3 or 4)`);
  }
  for (const name of shots) {
    const path = join(dir, name);
    const bytes = statSync(path).size;
    if (bytes > 262144) problems.push(`${name} is ${bytes} bytes (max 262144)`);
    const buf = readFileSync(path);
    const size = name.toLowerCase().endsWith('.png') ? pngSize(buf) : jpegSize(buf);
    if (!size) {
      problems.push(`${name} is not a readable PNG/JPEG`);
      continue;
    }
    const long = Math.max(size.w, size.h);
    const short = Math.min(size.w, size.h);
    if (long > 1280) problems.push(`${name} long side ${long} > 1280`);
    if (short < 480) problems.push(`${name} short side ${short} < 480`);
  }
  return problems;
}

const shotProblems = checkScreenshots(join(here, 'screenshots'));
if (shotProblems.length) {
  console.error(`main.ts: screenshot gate failed:\n  ${shotProblems.join('\n  ')}`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
