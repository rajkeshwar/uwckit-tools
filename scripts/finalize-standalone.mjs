#!/usr/bin/env node
// Post-build step for a tool deployed on its OWN subdomain (e.g. https://resume.uwckit.com/).
// Resolves the generated SEO placeholders to that origin, points sibling-tool links at their
// subdomains, copies the share image and writes sitemap.xml + robots.txt into the app's dist/.
// Skipped when scripts/build-site.mjs assembles the single-domain sub-path site (SITE_MODE=paths).
//   SITE_ORIGIN=https://resume.uwckit.com  – override this tool's origin
//   SITE_DOMAIN=uwckit.com                 – parent domain used for sibling tools
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS, BRAND } from '../seo/content.mjs';

if (process.env.SITE_MODE === 'paths') process.exit(0);

const id = process.argv[2];
const tool = TOOLS.find((t) => t.id === id);
if (!tool) { console.error(`finalize-standalone: unknown tool "${id}"`); process.exit(1); }

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = resolve(root, tool.dir, 'dist');
const domain = process.env.SITE_DOMAIN || 'uwckit.com';
const host = (t) => `https://${t.path}.${domain}`;
const origin = (process.env.SITE_ORIGIN || host(tool)).replace(/\/+$/, '');
const parent = BRAND.parent.replace(/\/*$/, '/');

const file = resolve(dist, 'index.html');
let html = readFileSync(file, 'utf8');
html = html.replaceAll(`__SITE_URL__/${tool.path}/`, `${origin}/`);
html = html.replaceAll('__SITE_URL__/og/', `${origin}/og/`);
html = html.replaceAll('__SITE_URL__/', parent);           // breadcrumb root → main landing page
for (const t of TOOLS) html = html.replaceAll(`href="/${t.path}/"`, `href="${host(t)}/"`);
html = html.replaceAll('<a href="/">UWC Kit Tools</a>', `<a href="${parent}">UWC Kit Tools</a>`);
writeFileSync(file, html);

const og = resolve(root, 'seo/og', `${tool.id}.png`);
if (existsSync(og)) { mkdirSync(resolve(dist, 'og'), { recursive: true }); cpSync(og, resolve(dist, 'og', `${tool.id}.png`)); }

const today = new Date().toISOString().slice(0, 10);
writeFileSync(resolve(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`);
writeFileSync(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`);
console.log(`✓ ${tool.name}: SEO resolved for ${origin}/`);
