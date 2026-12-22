#!/usr/bin/env node
// Writes the generated SEO blocks (head meta + JSON-LD, crawlable body content)
// into each app's index.html between marker comments. Idempotent.  Usage: npm run seo
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../seo/content.mjs';
import { headBlock, bodyBlock } from './lib/seo-render.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const strip = (html, name) => html.replace(new RegExp(`\\s*<!-- seo:${name}:start[\\s\\S]*?<!-- seo:${name}:end -->`, 'g'), '');

for (const t of TOOLS) {
  const file = resolve(root, t.dir, 'index.html');
  let html = readFileSync(file, 'utf8');
  html = strip(strip(html, 'head'), 'body');
  // Replace hand-written title/description with the generated ones.
  html = html.replace(/\s*<title>[\s\S]*?<\/title>/i, '').replace(/\s*<meta name="description"[^>]*>/i, '');
  html = html.replace(/(<meta name="viewport"[^>]*>)/i, `$1\n  ${headBlock(t)}`);
  html = html.replace(/(\s*)(<script type="module" src="\.\/src\/main\.ts"><\/script>)/, `$1${bodyBlock(t)}\n  $2`);
  writeFileSync(file, html);
  console.log('seo ✓', t.dir);
}
