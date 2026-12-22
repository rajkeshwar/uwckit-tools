/**
 * uwc-website/ssg.ts
 *
 * Build-time static site generator. Renders <uwc-website-app> to
 * Declarative Shadow DOM so search-engine crawlers can index the full
 * content without executing JavaScript.
 *
 * Run via:  node_modules/.bin/tsx ssg.ts   (called by build.js)
 */

// ← MUST be the very first import. Installs globalThis.document,
//   HTMLElement, customElements, etc. before any Lit component loads.
import '@lit-labs/ssr/lib/install-global-dom-shim.js';

// Side-effect imports — registers all website custom elements
import './src/app.js';

import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { html } from 'lit';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPS } from './src/data/apps.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
fs.mkdirSync(DIST, { recursive: true });

// ── 1. Server-render root component to Declarative Shadow DOM ────────────────
const rendered = await collectResult(render(html`<uwc-website-app></uwc-website-app>`));

// ── 2. Inject SSR'd markup into the HTML template ────────────────────────────
let page = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
page = page
  .replace('<uwc-website-app></uwc-website-app>', rendered)
  .replace('src="/src/main.ts"', 'src="/main.js"');

fs.writeFileSync(path.join(DIST, 'index.html'), page);
console.log('✓ dist/index.html  (SSG + Declarative Shadow DOM)');

// ── 3. Generate sitemap.xml ───────────────────────────────────────────────────
// Only URLs on this host belong here — the apps live on their own subdomains,
// each of which publishes its own sitemap.
const BASE = (process.env.SITE_URL || 'https://uwckit.com').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${BASE}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
${APPS.map(app => `    <image:image>
      <image:loc>${BASE}${app.img}</image:loc>
      <image:title>${app.name} — ${app.tagline}</image:title>
    </image:image>`).join('\n')}
  </url>
</urlset>
`;

fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);
console.log('✓ dist/sitemap.xml');
