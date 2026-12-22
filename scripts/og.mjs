#!/usr/bin/env node
// Renders 1200×630 Open Graph images (seo/og/*.png) for the hub and each tool with headless Chrome.
//   CHROME="/path/to/chrome" npm run og      (defaults to the macOS Google Chrome path)
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { TOOLS, HUB, BRAND } from '../seo/content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = resolve(root, 'seo/og');
mkdirSync(out, { recursive: true });
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const page = ({ glyph, name, line }) => `<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;font-family:"Helvetica Neue",Arial,sans-serif;color:#fff;
background:radial-gradient(900px 500px at 85% 10%,#7b7eff55,transparent),linear-gradient(135deg,#1b1e3a,#2c2f6b 60%,${BRAND.themeColor});
display:flex;flex-direction:column;justify-content:center;padding:0 90px;gap:28px}
.mark{width:96px;height:96px;border-radius:26px;background:#fff;color:${BRAND.themeColor};font:800 40px/96px Arial;text-align:center}
h1{font-size:84px;letter-spacing:-2px;line-height:1}p{font-size:36px;line-height:1.3;max-width:900px;opacity:.88}
.foot{position:absolute;left:90px;bottom:48px;font-size:26px;opacity:.7}</style>
<div class="mark">${esc(glyph)}</div><h1>${esc(name)}</h1><p>${esc(line)}</p><div class="foot">${esc(BRAND.name)} · free · private · in your browser</div>`;

const items = [
  { id: 'hub', glyph: 'UK', name: BRAND.name, line: HUB.h1 },
  ...TOOLS.map((t) => ({ id: t.id, glyph: t.glyph, name: t.name, line: t.h1.charAt(0).toUpperCase() + t.h1.slice(1) })),
];
const tmp = resolve(tmpdir(), 'uwckit-og'); mkdirSync(tmp, { recursive: true });
for (const it of items) {
  const f = resolve(tmp, `${it.id}.html`); writeFileSync(f, page(it));
  const r = spawnSync(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1200,630',
    `--screenshot=${resolve(out, it.id + '.png')}`, `file://${f}`], { stdio: 'ignore' });
  console.log(r.status === 0 ? 'og ✓' : 'og ✗', it.id);
}
rmSync(tmp, { recursive: true, force: true });
