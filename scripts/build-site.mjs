#!/usr/bin/env node
// Assembles the production site: every tool built under /<path>/, a hub page at /,
// sitemap.xml, robots.txt and Open Graph images, with __SITE_URL__ resolved.
//   SITE_URL=https://tools.uwckit.com npm run build:site        (default below)
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../seo/content.mjs';
import { hubPage } from './lib/seo-render.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = (process.env.SITE_URL || 'https://tools.uwckit.com').replace(/\/+$/, '');
const out = resolve(root, 'site-dist');
const skipBuild = process.argv.includes('--skip-build');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const t of TOOLS) {
  if (!skipBuild) {
    console.log(`\n▶ building ${t.dir} (base /${t.path}/)`);
    const r = spawnSync('npm', ['run', 'build', '-w', t.dir], {
      cwd: root, stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production', BASE_PATH: `/${t.path}/`, SITE_MODE: 'paths' },
    });
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
  cpSync(resolve(root, t.dir, 'dist'), resolve(out, t.path), { recursive: true });
}

writeFileSync(resolve(out, 'index.html'), hubPage());
if (existsSync(resolve(root, 'seo/og'))) cpSync(resolve(root, 'seo/og'), resolve(out, 'og'), { recursive: true });
// EPUB export runs as a Vercel function from the repo-root /api folder (see vercel.json).

// Resolve the origin placeholder in every generated HTML file.
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk(out).filter((f) => f.endsWith('.html'))) {
  writeFileSync(f, readFileSync(f, 'utf8').replaceAll('__SITE_URL__', SITE_URL));
}

const today = new Date().toISOString().slice(0, 10);
const urls = ['/', ...TOOLS.map((t) => `/${t.path}/`)];
writeFileSync(resolve(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>${u === '/' ? '1.0' : '0.9'}</priority></url>`).join('\n')}
</urlset>
`);
writeFileSync(resolve(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`\n✓ site assembled in site-dist/ for ${SITE_URL}`);
