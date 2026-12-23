// ═══════════════════════════════════════════════════════════════
//  ExportService — standalone HTML, print-to-PDF, and EPUB export.
//  Code is highlighted and Mermaid diagrams are rendered in the
//  browser for every format, in the book's theme. EPUB is packaged by
//  the /api/export-epub Vercel serverless function (epub-gen-memory);
//  see api/export-epub.js.
// ═══════════════════════════════════════════════════════════════
import type { BookTheme, DocMode, EpubChapter, EpubEdition, PaperSize } from './types.js';
import { PAPERS, effectiveMargin } from './types.js';
import { imageStore, blobToBase64 } from './images.js';
import {
  renderBody, paginate, buildSinglePage, generateTOC, highlightCode, renderDiagramsInto, type PageDecor,
} from './markdown.js';
import { AI_INSTRUCTIONS } from './sample.js';
import { getTheme, epubCss, embeddedDiagramFontCss } from '../styles/themes.js';

export interface ExportContext {
  md: string;
  /** Book title shown in the EPUB metadata (first cover line / H1). */
  title: string;
  mode: DocMode;
  theme: BookTheme;
  margin: string;
  fontSize: string;
  headerBlob: Blob | null;
  wmBlob: Blob | null;
  wmRotate: boolean;
  wmOpacity: number;
  paper: PaperSize;
  runHead: string | null;
  pageNums: boolean;
  wmDraft: boolean;
  epubEdition: EpubEdition;
}

/** Derive a filesystem-safe slug from the first H1, falling back to "book". */
export function getBookTitle(md: string): string {
  const m = md.match(/^#\s+(.+)$/m);
  return m
    ? m[1]!.trim().replace(/[^a-zA-Z0-9 ]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'book'
    : 'book';
}

const slugify = (s: string): string =>
  s.replace(/[^a-zA-Z0-9 ]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'book';

export function dlBlob(blob: Blob, fname: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fname;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function downloadAIInstructions(): void {
  dlBlob(new Blob([AI_INSTRUCTIONS], { type: 'text/markdown' }), 'bookcraft-ai-instructions.md');
}

export function exportMarkdown(md: string): void {
  dlBlob(new Blob([md], { type: 'text/markdown' }), getBookTitle(md) + '.md');
}

/** Length → millimetres (cm, mm, in, pt, px). */
function toMm(len: string): number {
  const m = len.match(/^([\d.]+)(cm|mm|in|pt|px)$/);
  if (!m) return 25;
  const v = parseFloat(m[1]!);
  return { cm: v * 10, mm: v, in: v * 25.4, pt: v * 25.4 / 72, px: v * 25.4 / 96 }[m[2] as 'cm']!;
}

/** Page-margin factors per mode (top, side, bottom) — the same proportions the preview uses. */
function marginFactors(mode: DocMode): [number, number, number] {
  return mode === 'notes' ? [0.55, 0.6, 0.55] : mode === 'question' ? [0.6, 0.65, 0.6] : [0.75, 1, 0.8];
}

/** Build a fully self-contained HTML document (base64 images, inlined CSS, pre-rendered diagrams). */
export async function buildFullHTML(ctx: ExportContext): Promise<string> {
  const { theme, margin, fontSize, mode } = ctx;
  const title = ctx.title || getBookTitle(ctx.md);

  const resolvedMd = await imageStore.resolveRefs(ctx.md, true);
  const body = document.createElement('div');
  body.innerHTML = renderBody(resolvedMd, mode);
  highlightCode(body);
  await renderDiagramsInto(body, theme);

  const styles = Array.from(document.styleSheets).map((s) => {
    try { return Array.from(s.cssRules).map((r) => r.cssText).join('\n'); }
    catch { return ''; }
  }).join('\n');

  const hdrB64 = ctx.headerBlob ? await blobToBase64(ctx.headerBlob) : null;
  const wmB64  = ctx.wmBlob ? await blobToBase64(ctx.wmBlob) : null;
  const decor: PageDecor = {
    headerUrl: hdrB64, wmUrl: wmB64, wmRotate: ctx.wmRotate, wmOpacity: ctx.wmOpacity,
    paper: ctx.paper, runHead: ctx.runHead, pageNums: ctx.pageNums, wmDraft: ctx.wmDraft,
  };

  // Book paginates by :::pagebreak:::; question/notes render as one flowing page.
  const holder = document.createElement('div');
  holder.innerHTML = mode === 'book'
    ? paginate(body.innerHTML, theme, margin, fontSize, decor)
    : buildSinglePage(body.innerHTML, theme, margin, fontSize, decor, mode);
  generateTOC(holder);

  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${getTheme(theme).fontsUrl}" rel="stylesheet">
<style>
${styles}
html,body{height:auto!important;overflow:visible!important;display:block!important;font-family:system-ui,sans-serif}
body{margin:0!important;padding:32px 20px!important;background:#8a8e96!important;color:#1a1d2e!important}
#preview-scroll{display:flex;flex-direction:column;gap:24px;align-items:center}
.book-page{max-width:100%!important}
@media print{
  @page{size:${PAPERS[ctx.paper].css};margin:0}
  html,body{background:#fff!important;padding:0!important}
  #preview-scroll{display:block}
  .book-page{margin:0!important;box-shadow:none!important;border-radius:0!important;break-after:page}
  .book-page:last-child{break-after:auto}
  .page-break-visual{display:none}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}
</style>
</head>
<body>
<div id="preview-scroll">
${holder.innerHTML}
</div>
</body>
</html>`;
}

export interface PrintOptions {
  margin: string;
  fontSize: string;
  paper: PaperSize;
  runHead: string | null;
  pageNums: boolean;
  theme: BookTheme;
  mode: DocMode;
}

/**
 * Open a print-ready window from the live preview. The window opens right away
 * (so pop-up blockers allow it) and is filled once `ready` (fonts + diagrams) resolves.
 */
export async function doPrint(o: PrintOptions, ready?: Promise<unknown>): Promise<void> {
  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) { alert('Pop-up blocked — please allow pop-ups for this page and try again.'); return; }
  win.document.write('<p style="font:14px system-ui;padding:2rem;color:#555">Preparing pages…</p>');
  await ready?.catch(() => undefined);

  const t = getTheme(o.theme);
  const paper = PAPERS[o.paper];
  const bm = toMm(effectiveMargin(o.margin, o.paper));
  const [ft, fs, fb] = marginFactors(o.mode);
  // The page box is a little wider than the text column: code, diagrams and tables bleed
  // 25% of the margin into it, and Blueprint hangs section numbers further out (45%).
  // Anything outside the @page box would be clipped, so the box starts at 45%.
  const gutter = bm * 0.45;
  const top = bm * ft, bottom = bm * fb, side = bm * fs - gutter;
  const mm = (v: number) => `${v.toFixed(2)}mm`;

  const cssStr = (s: string): string => '"' + s.replace(/["\\]/g, '').replace(/\n/g, ' ') + '"';
  const muted = t.tokens.muted ?? '#6b7280';
  // Chrome draws @page margin boxes, so the running head and page numbers reach the PDF in
  // the theme's own typeface; browsers without support simply leave them out.
  const head = o.runHead && o.mode === 'book'
    ? `@top-left{content:${cssStr(o.runHead)};font-family:${t.uiFont};font-size:7.5pt;letter-spacing:.08em;text-transform:uppercase;color:${muted};vertical-align:bottom;padding-bottom:4mm}` : '';
  const folio = o.pageNums
    ? `@bottom-right{content:counter(page);font-family:${t.uiFont};font-size:8.5pt;color:${muted};vertical-align:top;padding-top:5mm}` : '';

  const pages = Array.from(document.querySelectorAll('#preview-scroll .book-page'));
  const startsWithCover = !!pages[0]?.querySelector('.page-inner > .book-cover:first-child');
  const coverBlank = startsWithCover ? '@page :first{@top-left{content:none}@bottom-right{content:none}}' : '';

  const fontLinks = Array.from(document.querySelectorAll('link[rel="stylesheet"], link[rel="preconnect"]'))
    .map((l) => l.outerHTML).join('\n');

  const uiSelectors = [
    '#tb', '#editor', '#editor-panel', '#preview-panel', '#preview-scroll',
    '#statusbar', '#resize-handle', '#main{', '#toast', '#dark-btn',
    '#ai-guide', '#mob-', '.brand', '.brand-',
    '.tb-spacer', '.undo-redo', '.sep{', '.panel-bar',
    '.panel-label', '.counter', '.preview-tabs', '.ptab',
    '.upload-zone', '.img-preview', '.settings-row', '.theme-opt',
    '.swatch', '.mob-', '.status-dot', '#status-msg', '.print-tip-',
    '.ai-hero', '.ai-step', '.ai-tag', '.ai-download',
    '.ai-prompt', '.ai-tags', '@keyframes',
    '#workspace', '.fmt-bar', '.doc-title', '.grp-inline', '.page-pop', '.mobile-tabs', '.panel-badges', '.hide-sm', 'bc-app', 'uwc-',
  ];
  const isAppLayoutRule = (r: CSSRule): boolean => {
    const s = (r as CSSStyleRule).selectorText || '';
    return (s === 'html, body' || s === 'html,body' || s === 'html' || s === 'body') &&
           (r.cssText.includes('overflow') || r.cssText.includes('height:100%') ||
            r.cssText.includes('display:flex') || r.cssText.includes('flex-direction:column'));
  };
  const styles = Array.from(document.styleSheets)
    .flatMap((ss) => { try { return Array.from(ss.cssRules); } catch { return []; } })
    .filter((r) => {
      if (isAppLayoutRule(r)) return false;
      const sel = (r as CSSStyleRule).selectorText || r.cssText || '';
      return !uiSelectors.some((u) => sel.includes(u));
    })
    .map((r) => r.cssText)
    .join('\n');

  const printHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${(o.runHead ?? 'BookCraft').replace(/</g, '&lt;')}</title>
${fontLinks}
<style>
*, *::before, *::after { box-sizing: border-box; }
html, body { background: #fff; margin: 0; padding: 0; }
@page { size: ${paper.css}; margin: ${mm(top)} ${mm(side)} ${mm(bottom)}; ${head} ${folio} }
${coverBlank}
${styles}
.book-page { box-shadow: none !important; border-radius: 0 !important; width: 100% !important; max-width: none !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; zoom: 1 !important; position: relative !important; }
.book-page .page-inner { padding: 0 ${mm(gutter)} !important; }
html, body { background: #fff !important; }
.has-header .page-inner { padding-top: 75px !important; }
.page-footer, .running-head { display: none !important; }
.page-break-visual { display: block !important; height: 0 !important; margin: 0 !important; border: 0 !important; break-after: page; }
.page-break-visual::after { content: none !important; }
* { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
</style>
</head>
<body>${pages.map((p) => p.outerHTML).join('\n')}</body>
</html>`;

  win.document.open();
  win.document.write(printHtml);
  win.document.close();
  const go = (): void => {
    void win.document.fonts.ready.then(() => setTimeout(() => { win.focus(); win.print(); win.close(); }, 250));
  };
  if (win.document.readyState === 'complete') go();
  else win.addEventListener('load', go, { once: true });
}

// ── EPUB ─────────────────────────────────────────────────────────
/** Split the rendered book into chapters at every H1 or :::chapter opener. */
function splitIntoChapters(bookTitle: string, root: HTMLElement): EpubChapter[] {
  const chapters: EpubChapter[] = [];
  let currentTitle = bookTitle;
  let current: Node[] = [];
  const flush = () => {
    const wrapper = document.createElement('div');
    current.forEach((n) => wrapper.appendChild(n));
    if (wrapper.innerHTML.trim()) chapters.push({ title: currentTitle, content: wrapper.innerHTML });
    current = [];
  };
  Array.from(root.childNodes).forEach((node) => {
    const el = node as Element;
    const isOpener = node.nodeType === 1 && (el.nodeName === 'H1' || el.classList.contains('chapter-break'));
    if (isOpener) {
      flush();
      const label = el.querySelector?.('.chapter-title')?.textContent
        ?? (el.classList.contains('chapter-break') ? `Chapter ${el.querySelector('.cn-num')?.textContent?.replace(/^0/, '') ?? ''}` : el.textContent);
      currentTitle = label?.trim() || bookTitle;
    }
    current.push(node);
  });
  flush();
  if (chapters.length === 0) chapters.push({ title: bookTitle, content: root.innerHTML || '<p></p>' });
  return chapters;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Rasterise a rendered Mermaid SVG to a PNG data URL (fonts inlined, background filled). */
async function svgToPng(svg: SVGSVGElement, fontCss: string, background: string): Promise<{ url: string; width: number }> {
  const vb = svg.viewBox.baseVal;
  const w = vb.width || svg.getBoundingClientRect().width || 600;
  const h = vb.height || svg.getBoundingClientRect().height || 400;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', SVG_NS);
  clone.setAttribute('width', String(w));
  clone.setAttribute('height', String(h));
  clone.removeAttribute('style');
  if (fontCss) {
    const style = document.createElementNS(SVG_NS, 'style');
    style.textContent = fontCss;
    clone.insertBefore(style, clone.firstChild);
  }
  const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml;charset=utf-8' });
  const src = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = src;
    await img.decode();
    // Fonts inside an SVG image can settle a moment after decode.
    await new Promise((r) => setTimeout(r, 60));
    const scale = Math.min(3, 2400 / w);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const g = canvas.getContext('2d')!;
    g.fillStyle = background;
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(img, 0, 0, canvas.width, canvas.height);
    return { url: canvas.toDataURL('image/png'), width: w };
  } finally {
    URL.revokeObjectURL(src);
  }
}

export interface EpubResult { blob: Blob; filename: string; }

/** Build the EPUB (highlighted code, diagram images, themed CSS, embedded fonts) and return it. */
export async function exportEPUB(ctx: ExportContext): Promise<EpubResult> {
  const bookTitle = ctx.title || 'My Book';
  const dark = ctx.epubEdition !== 'light';
  const theme = getTheme(ctx.theme);

  const resolvedMd = await imageStore.resolveRefs(ctx.md, true);
  const root = document.createElement('div');
  root.innerHTML = renderBody(resolvedMd, ctx.mode);
  // E-readers paginate and build their own table of contents.
  root.querySelectorAll('.toc-placeholder, .page-break-visual').forEach((e) => e.remove());
  highlightCode(root);

  const sources = new Map<Element, string>();
  root.querySelectorAll('.mermaid').forEach((el) => sources.set(el, el.textContent ?? ''));
  const svgs = await renderDiagramsInto(root, ctx.theme, dark);
  if (svgs.length) {
    const fontCss = await embeddedDiagramFontCss(ctx.theme);
    const bg = dark ? theme.dark.paper ?? '#111' : '#ffffff';
    let n = 0;
    for (const svg of svgs) {
      const box = svg.closest('.mermaid');
      if (!box) continue;
      n++;
      try {
        const { url, width } = await svgToPng(svg, fontCss, bg);
        const fig = document.createElement('figure');
        fig.className = 'diagram';
        const img = document.createElement('img');
        img.src = url;
        img.alt = `Diagram ${n}`;
        // 1em ≈ 16 CSS px, so labels keep the size they have on the printed page.
        img.setAttribute('style', `width:${(width / 16).toFixed(2)}em`);
        fig.appendChild(img);
        box.replaceWith(fig);
      } catch (err) {
        console.warn('[exportEPUB] diagram image failed', err);
        const pre = document.createElement('pre');
        pre.className = 'mermaid-src';
        pre.textContent = sources.get(box) ?? '';
        box.replaceWith(pre);
      }
    }
  }
  // Diagrams that failed to parse are still raw source in a .mermaid div.
  root.querySelectorAll('.mermaid').forEach((el) => {
    const pre = document.createElement('pre');
    pre.className = 'mermaid-src';
    pre.textContent = sources.get(el) ?? el.textContent ?? '';
    el.replaceWith(pre);
  });

  // Theme styles hang off a .bk wrapper rather than <body>: many readers swap
  // the <body> font for their own, which would turn body text into a plain
  // printed face while headings keep the theme font.
  const chapters = splitIntoChapters(bookTitle, root)
    .map((c) => ({ ...c, content: `<div class="bk">${c.content}</div>` }));
  const response = await fetch('/api/export-epub', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: bookTitle,
      author: 'BookCraft',
      theme: ctx.theme,
      edition: dark ? 'dark' : 'light',
      css: epubCss(ctx.theme, dark),
      fontsUrl: theme.epubFontsUrl,
      chapters,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Server error' }));
    throw new Error(err.detail || err.error || `HTTP ${response.status}`);
  }

  const blob = await response.blob();
  return { blob, filename: `${slugify(bookTitle)}${dark ? '' : '-light'}.epub` };
}
