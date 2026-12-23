/**
 * api/export-epub.js
 * Vercel Serverless Function — generates a valid EPUB 3 file server-side
 * using epub-gen-memory (pure JS, no native binaries — works on Vercel).
 *
 * POST /api/export-epub
 * Body: { title, author, theme, edition, css, fontsUrl, chapters }
 *   css      — the theme stylesheet built in the browser (src/styles/themes.ts → epubCss)
 *   fontsUrl — a fonts.googleapis.com css2 URL; its TrueType files are embedded
 *   chapters — [{ title, content }], code already highlighted, diagrams as PNG data: URLs
 * Response: application/epub+zip binary stream
 *
 * Keep this file identical to /api/export-epub.js at the repo root.
 */

import lib from 'epub-gen-memory';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const epub = lib.default || lib;

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
};

const MAX_CSS = 200_000;
const FONT_CSS_PREFIX = 'https://fonts.googleapis.com/css2?';
const FONT_FILE_PREFIX = 'https://fonts.gstatic.com/';
const IMAGE_EXT = { png: 'png', jpeg: 'jpg', jpg: 'jpg', gif: 'gif', webp: 'webp', 'svg+xml': 'svg' };

/**
 * Faces embedded from ./_fonts instead of Google. Google's static TrueType
 * files are cut at each axis default, so Shantell Sans arrives in its formal
 * design (INFM 0). The Sketchbook theme needs INFM 55, and e-readers can't
 * vary a static font, so these files are pre-built at INFM 55 (see _fonts/README.md).
 * Keyed by family, then `${weight}${style}`.
 */
const BUNDLED_FONTS = {
  'Shantell Sans': {
    '400normal': 'ShantellSans-Informal-400.ttf',
    '700normal': 'ShantellSans-Informal-700.ttf',
    '400italic': 'ShantellSans-Informal-400i.ttf',
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let workDir = null;
  try {
    const {
      title    = 'My Book',
      author   = 'BookCraft',
      chapters = [],
      css      = '',
      fontsUrl = '',
    } = req.body || {};

    if (!Array.isArray(chapters) || chapters.length === 0) {
      return res.status(400).json({ error: 'No chapters provided' });
    }

    // Inline images (uploads, rendered diagrams) arrive as data: URLs, which
    // epub-gen-memory cannot fetch. Write them to per-request temp files in
    // os.tmpdir() (writable on Vercel) and link those; removed in `finally`.
    workDir = await mkdtemp(join(tmpdir(), 'bookcraft-epub-'));
    let imageCount = 0;
    const content = [];
    for (const [i, ch] of chapters.entries()) {
      const html = await inlineImagesToFiles(sanitiseHTML(String(ch.content || '<p></p>')), workDir, () => ++imageCount);
      content.push({
        title: String(ch.title || (i === 0 ? title : `Chapter ${i + 1}`)),
        content: html,
      });
    }

    const themeCss = typeof css === 'string' && css.trim() && css.length <= MAX_CSS
      ? stripCssImports(css)
      : LEGACY_CSS;
    const embedded = await embedFonts(fontsUrl);

    const options = {
      title: String(title),
      author,
      publisher: 'BookCraft',
      lang: 'en',
      css: embedded.css + themeCss,
      fonts: embedded.fonts,
      tocTitle: 'Table of Contents',
      prependChapterTitles: false,
      // A missing font must not sink the whole book; readers fall back to the next family.
      ignoreFailedDownloads: true,
    };

    const epubBuffer = await epub(options, content);

    if (!epubBuffer || !epubBuffer.length) {
      throw new Error('epub-gen-memory returned an empty buffer');
    }

    const safeFilename = String(title)
      .replace(/[^a-z0-9\s-]/gi, '')
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase() || 'book';

    res.setHeader('Content-Type', 'application/epub+zip');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}.epub"`);
    res.setHeader('Content-Length', epubBuffer.length);
    res.setHeader('Cache-Control', 'no-store');

    return res.status(200).send(epubBuffer);

  } catch (err) {
    console.error('[export-epub] Error:', err);
    return res.status(500).json({
      error: 'EPUB generation failed',
      detail: err.message,
    });
  } finally {
    if (workDir) await rm(workDir, { recursive: true, force: true }).catch(() => {});
  }
}

function sanitiseHTML(html) {
  return html
    .replace(/<br\s*\/?>/gi, '<br/>')
    .replace(/<hr\s*\/?>/gi, '<hr/>')
    .replace(/<img([^>]*?)(?:\s*\/)?>/gi, '<img$1/>')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\s+data-[a-z-]+=["'][^"']*["']/gi, '');
}

/** Replace src="data:image/…;base64,…" with file:// URLs of temp files (which epub-gen-memory can read). */
async function inlineImagesToFiles(html, dir, nextId) {
  const re = /src=(["'])data:image\/([a-z+]+);base64,([A-Za-z0-9+/=\s]+)\1/gi;
  const writes = [];
  const out = html.replace(re, (_m, q, type, data) => {
    const ext = IMAGE_EXT[type.toLowerCase()];
    if (!ext) return 'src=""';
    const file = join(dir, `img-${nextId()}.${ext}`);
    writes.push(writeFile(file, Buffer.from(data.replace(/\s+/g, ''), 'base64')));
    return `src=${q}${pathToFileURL(file).href}${q}`;
  });
  await Promise.all(writes);
  return out;
}

/** The client CSS should be self-contained; never let it pull remote resources. */
function stripCssImports(css) {
  return css.replace(/@import[^;]+;/gi, '').replace(/url\(\s*['"]?(?!data:)[^)]*\)/gi, 'none');
}

/**
 * Fetch a Google Fonts css2 stylesheet server-side (Google serves TrueType to
 * non-browser clients, the most widely supported EPUB font format) and turn it
 * into epub-gen-memory font entries plus @font-face rules pointing at ./fonts/.
 */
async function embedFonts(fontsUrl) {
  const none = { css: '', fonts: [] };
  if (typeof fontsUrl !== 'string' || !fontsUrl.startsWith(FONT_CSS_PREFIX)) return none;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    const r = await fetch(fontsUrl, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
    if (!r.ok) return none;
    const sheet = await r.text();
    const fonts = [];
    const faces = [];
    for (const block of sheet.split('@font-face').slice(1)) {
      const family = block.match(/font-family:\s*'([^']+)'/)?.[1];
      const style = block.match(/font-style:\s*(\w+)/)?.[1] || 'normal';
      const weight = block.match(/font-weight:\s*(\d+)/)?.[1] || '400';
      const remote = block.match(/url\((https:[^)]+\.ttf)\)/)?.[1];
      if (!family || !remote || !remote.startsWith(FONT_FILE_PREFIX)) continue;
      const bundled = BUNDLED_FONTS[family]?.[`${weight}${style}`];
      const url = bundled ? new URL(`./_fonts/${bundled}`, import.meta.url).href : remote;
      const filename = `${family.replace(/[^a-z0-9]+/gi, '')}-${weight}${style === 'italic' ? 'i' : ''}.ttf`;
      if (fonts.some((f) => f.filename === filename)) continue;
      fonts.push({ filename, url });
      faces.push(`@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};src:url(./fonts/${filename}) format('truetype')}`);
    }
    return { css: faces.join('\n') + '\n', fonts };
  } catch {
    return none;
  }
}

/** Fallback for older clients that send no CSS. */
const LEGACY_CSS = `
    body { margin: 0; padding: 0; font-family: Georgia, 'Times New Roman', serif; line-height: 1.6; color: #1a1a1a; }
    p { margin: 0 0 0.75em; }
    h1, h2, h3 { line-height: 1.2; color: #14213d; }
    img { max-width: 100%; height: auto; display: block; margin: 0.8em auto; }
    pre { background: #f5f5f5; padding: 12px; border-radius: 4px; white-space: pre-wrap; font-size: 0.85em; }
    code { font-family: monospace; font-size: 0.9em; }
    blockquote { margin: 1em 0; padding: 0.5em 1em; border-left: 3px solid #ccc; color: #555; }
    table { width: 100%; border-collapse: collapse; margin: 1em 0; }
    th { padding: 8px 12px; text-align: left; font-weight: 600; border-bottom: 1px solid #333; }
    td { padding: 7px 12px; border-bottom: 1px solid #e0e0e0; }
    hr { border: none; border-top: 1px solid #ccc; margin: 1.5em 0; }
    mark { background: #fff3b0; padding: 0 2px; }
    ul, ol { margin: 0.5em 0 0.85em 1.5em; }
`;
