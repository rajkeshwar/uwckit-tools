/**
 * uwc-website/build.js
 *
 * Production build for @uwckit/website.
 *
 *   node build.js
 *   NODE_ENV=production node build.js
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

// tsx may be hoisted to the monorepo root; walk up until we find it
const __dirname = path.dirname(fileURLToPath(import.meta.url));
function resolveBin(name) {
  let dir = __dirname;
  while (true) {
    const bin = path.join(dir, 'node_modules', '.bin', name);
    if (fs.existsSync(bin)) return bin;
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error(`Cannot find ${name} in any node_modules/.bin`);
    dir = parent;
  }
}

const isProd = process.env.NODE_ENV === 'production';

if (fs.existsSync('dist')) fs.rmSync('dist', { recursive: true });
fs.mkdirSync('dist', { recursive: true });

// ── 1. Static site generation (SSR → DSD HTML + sitemap.xml) ────────────────
console.log('Running SSG…');
execFileSync(resolveBin('tsx'), ['ssg.ts'], { stdio: 'inherit' });

// ── 2. Bundle application (hydrates the SSR'd HTML on the client) ────────────
console.log('Bundling application…');
await esbuild.build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'esm',
  target: 'es2020',
  outfile: 'dist/main.js',
  sourcemap: !isProd,
  minify: isProd,
  loader: { '.css': 'text' },
});
console.log('✓ dist/main.js');

// ── 3. Copy static assets ─────────────────────────────────────────────────────
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    entry.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

if (fs.existsSync('public')) {
  for (const entry of fs.readdirSync('public', { withFileTypes: true })) {
    if (entry.name === 'robots.txt') {
      fs.copyFileSync(`public/robots.txt`, `dist/robots.txt`);
    } else if (entry.isDirectory()) {
      copyDir(`public/${entry.name}`, `dist/${entry.name}`);
    } else {
      fs.copyFileSync(`public/${entry.name}`, `dist/${entry.name}`);
    }
  }
  console.log('✓ dist/  (public assets + robots.txt)');
}

if (fs.existsSync('images')) {
  copyDir('images', 'dist/images');
  console.log('✓ dist/images/');
}

// ── 4. Copy theme CSS ─────────────────────────────────────────────────────────
const themeSrc = 'node_modules/@uwckit/components/dist/themes';
if (fs.existsSync(themeSrc)) {
  fs.mkdirSync('dist/themes', { recursive: true });
  for (const file of fs.readdirSync(themeSrc)) {
    fs.copyFileSync(`${themeSrc}/${file}`, `dist/themes/${file}`);
  }
  console.log('✓ dist/themes/');
} else {
  console.warn('⚠  @uwckit/components dist/themes not found — run build:components first.');
}

console.log(`\n✓ Build complete → dist/  [${isProd ? 'production' : 'development'}]`);
