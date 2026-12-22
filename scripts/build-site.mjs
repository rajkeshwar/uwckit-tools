#!/usr/bin/env node
// Assembles the production site: every tool built under /<path>/, a hub page at /,
// sitemap.xml, robots.txt and Open Graph images, with __SITE_URL__ resolved.
//   SITE_URL=https://uwckit.com npm run build:site        (default below)
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../seo/content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = (process.env.SITE_URL || 'https://uwckit.com').replace(/\/+$/, '');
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

// Landing page (uwckit.com): the SSG'd uwc-website build is copied to the site root
// (index.html, main.js, images/, logo.svg, sitemap.xml, robots.txt).
if (!skipBuild) {
  console.log('\n▶ building uwc-website (landing page)');
  const r = spawnSync('npm', ['run', 'build', '-w', 'uwc-website'], { cwd: root, stdio: 'inherit', env: { ...process.env, NODE_ENV: 'production', SITE_URL } });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
cpSync(resolve(root, 'uwc-website/dist'), out, { recursive: true, filter: (s) => !/uwc-website\/dist\/themes/.test(s) });
if (existsSync(resolve(root, 'seo/og'))) cpSync(resolve(root, 'seo/og'), resolve(out, 'og'), { recursive: true });
// EPUB export runs as a Vercel function from the repo-root /api folder (see vercel.json).

// Resolve the origin placeholder in every generated HTML file.
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
for (const f of walk(out).filter((f) => f.endsWith('.html'))) {
  writeFileSync(f, readFileSync(f, 'utf8').replaceAll('__SITE_URL__', SITE_URL));
}

// sitemap.xml and robots.txt come from uwc-website (landing page only: each tool has its own subdomain).
console.log(`\n✓ site assembled in site-dist/ for ${SITE_URL}`);
