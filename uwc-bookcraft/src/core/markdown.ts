// ═══════════════════════════════════════════════════════════════
//  MarkdownEngine — turns BookCraft Markdown (GFM + custom :::tags)
//  into HTML for the three document modes (book / question / notes),
//  paginates book output, builds the auto TOC, and renders Mermaid
//  diagrams. Uses the global `marked`, `hljs` and `mermaid` UMD
//  builds loaded via CDN (see index.html).
// ═══════════════════════════════════════════════════════════════
import type { BookTheme, DocMode, PaperSize } from './types.js';
import { PAPERS, effectiveMargin } from './types.js';
import { mermaidConfig, ensureThemeFonts } from '../styles/themes.js';

/** Header-image / watermark decoration applied to every (non-cover) page. */
export interface PageDecor {
  headerUrl: string | null;
  wmUrl: string | null;
  wmRotate: boolean;
  wmOpacity: number;
  /** Paper preset — drives the page width / aspect ratio. */
  paper: PaperSize;
  /** Small running title at the top of every inner page (null = off). */
  runHead: string | null;
  /** Folio ("— 2 —") at the bottom of every inner page. */
  pageNums: boolean;
  /** "DRAFT" text watermark across every page. */
  wmDraft: boolean;
}

const CALLOUT_TYPES = ['info', 'warning', 'danger', 'tip', 'note', 'sidebar'];

let configured = false;

/** Configure marked once: GFM, line-breaks, and the book image renderer. */
export function configureMarked(): void {
  if (configured) return;
  marked.use({ breaks: true, gfm: true });

  const bookRenderer = new marked.Renderer();
  bookRenderer.image = (href: string, title: string | null, text: string): string => {
    if (title) {
      return `<figure class="book-figure"><img src="${href}" alt="${text}" loading="lazy"><figcaption>${captionLabel(title)}</figcaption></figure>`;
    }
    return `<img src="${href}" alt="${text}" loading="lazy">`;
  };
  // ```java HashRing.java  → a listing with a file-name caption bar. Plain fences keep the default renderer.
  bookRenderer.code = (code: string, infostring: string | undefined, escaped: boolean): string | false => {
    const m = (infostring ?? '').trim().match(/^(\S+)\s+(.+)$/);
    if (!m) return false;
    const lang = m[1]!.replace(/[^\w+#.-]/g, '');
    const file = m[2]!.replace(/^title=/, '').replace(/^["']|["']$/g, '').trim();
    const body = (escaped ? code : esc(code)).replace(/\n$/, '');
    return `<div class="listing"><div class="listing-cap"><span class="file">${esc(file)}</span></div>` +
      `<pre><code class="language-${lang}">${body}\n</code></pre></div>\n`;
  };
  marked.use({ renderer: bookRenderer });
  configured = true;
}

// ── Mermaid extraction (runs before Markdown parsing) ──────────
const MERMAID_TOKEN = (i: number) => `xMERMAIDBLOCKx${i}x`;

function extractMermaid(md: string): { md: string; blocks: string[] } {
  const blocks: string[] = [];
  const push = (code: string): string => {
    const token = MERMAID_TOKEN(blocks.length);
    blocks.push(code.trim());
    return `\n\n${token}\n\n`;
  };
  // ```mermaid fenced code blocks
  md = md.replace(/```mermaid\s*\n([\s\S]*?)```/g, (_m, c: string) => push(c));
  // :::mermaid ... ::: blocks
  md = md.replace(/:::mermaid\s*\n([\s\S]*?):::/g, (_m, c: string) => push(c));
  return { md, blocks };
}

function injectMermaid(html: string, blocks: string[]): string {
  blocks.forEach((code, i) => {
    const token = MERMAID_TOKEN(i);
    const div = `<div class="mermaid">${code}</div>`;
    html = html
      .replace(new RegExp(`<p>\\s*${token}\\s*</p>`, 'g'), div)
      .split(token).join(div);
  });
  return html;
}

// ── Shared inline / block tags (all modes) ─────────────────────
function processCommonTags(md: string): string {
  // Callout boxes
  md = md.replace(/:::(\w+)\n([\s\S]*?):::/g, (m, type: string, content: string) => {
    if (CALLOUT_TYPES.includes(type)) return `<div class="callout c-${type}">\n\n${content.trim()}\n\n</div>`;
    return m;
  });
  // Two columns
  md = md.replace(/:::two-col\n([\s\S]*?):::/g, (_m, c: string) =>
    `<div class="two-col">${marked.parse(c.trim())}</div>`);
  // Figure + caption
  md = md.replace(/:::figure\{(.*?)\}\n([\s\S]*?):::/g, (_m, cap: string, content: string) =>
    `<figure class="book-figure">${content.trim()}<figcaption>${captionLabel(cap)}</figcaption></figure>`);
  // Inline highlight, keyboard key, fill-in blank
  md = md.replace(/==(.*?)==/g, '<mark>$1</mark>');
  md = md.replace(/\[\[kbd:(.*?)\]\]/g, '<kbd>$1</kbd>');
  md = md.replace(/\[\[blank(?::(\d+))?\]\]/g, (_m, n?: string) =>
    `<span class="inline-blank" style="min-width:${n ? +n / 2 : 6}em"></span>`);
  return md;
}

// ── Book-structural tags ───────────────────────────────────────
function processBookTags(md: string): string {
  md = md.replace(/:::cover\n([\s\S]*?):::/g, (_m, content: string) => buildCover(content));
  md = md.replace(/:::chapter\{(\d+)\}\n?([\s\S]*?):::/g, (_m, n: string, title: string) => buildChapter(+n, title.trim()));
  md = md.replace(/:::toc:::/g,
    '<div class="toc-placeholder"><div class="book-toc"><div class="toc-title">Table of Contents</div><div class="toc-body"></div></div></div>');
  md = md.replace(/:::pagebreak:::/g, '<div class="page-break-visual"></div>');
  return md;
}

/** Chapter opener: every theme styles the same spans (label, number, roman numeral, title). */
function buildChapter(n: number, title: string): string {
  const pad = n < 10 ? '<span class="cn-pad">0</span>' : '';
  return `<div class="chapter-break"><div class="cn-line"><span class="cn-label">Chapter</span> ` +
    `<span class="cn-num">${pad}${n}</span><span class="cn-roman">${toRoman(n)}</span></div>` +
    (title ? `<div class="chapter-title">${title}</div>` : '') + `</div>`;
}

function toRoman(n: number): string {
  if (!(n > 0 && n < 4000)) return String(n);
  const map: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, r] of map) while (n >= v) { out += r; n -= v; }
  return out;
}

/** "Figure 2.1: The ring" → the "Figure 2.1" part becomes a label the theme can colour. */
function captionLabel(cap: string): string {
  return cap.replace(/^((?:Figure|Fig\.|Table|Listing|Diagram)\s+[\w.-]+?)[:.]?\s+/i, '<b>$1</b>');
}

function buildCover(content: string): string {
  const lines = content.trim().split('\n').map((l) => l.trim()).filter(Boolean);
  let title = '', subtitle = '', author = '';
  lines.forEach((line, i) => {
    if (line.toLowerCase().startsWith('author:')) author = line.slice(7).trim();
    else if (i === 0) title = line;
    else if (!author) subtitle = line;
  });
  return `<div class="book-cover">` +
    `<div class="book-cover-ornament">✦ ✦ ✦</div>` +
    (title ? `<div class="book-cover-title">${title}</div>` : '') +
    (subtitle ? `<div class="book-cover-subtitle">${subtitle}</div>` : '') +
    `<div class="book-cover-rule"></div>` +
    (author ? `<div class="book-cover-author">by ${author}</div>` : '') +
    `</div>`;
}

// ── Notes mode: book features minus banner / TOC / page breaks ──
function processNotesTags(md: string): string {
  // Cover → a plain title (no banner)
  md = md.replace(/:::cover\n([\s\S]*?):::/g, (_m, content: string) => {
    const lines = content.trim().split('\n').map((l) => l.trim()).filter(Boolean);
    const title = lines[0] ?? '';
    const rest = lines.slice(1).filter((l) => !l.toLowerCase().startsWith('author:'));
    return `# ${title}\n\n${rest.length ? `*${rest.join(' · ')}*\n\n` : ''}`;
  });
  // Chapter → a light section heading
  md = md.replace(/:::chapter\{(\d+)\}\n?([\s\S]*?):::/g, (_m, n: string, title: string) =>
    `## ${title.trim() || 'Chapter ' + n}\n`);
  md = md.replace(/:::toc:::/g, '');         // no table of contents
  md = md.replace(/:::pagebreak:::/g, '');   // no page breaks in notes
  return md;
}

// ── Question mode tags ─────────────────────────────────────────
function processQuestionTags(md: string): string {
  // Exam / paper header (replaces cover + toc)
  md = md.replace(/:::paper\n([\s\S]*?):::/g, (_m, content: string) => buildPaperHeader(content));

  // Result footer (marks / remarks / guardian's signature)
  md = md.replace(/:::result:::/g, () => buildResultFooter());

  // Section header with optional marks: :::section{Section A — 10 marks}
  md = md.replace(/:::section\{(.*?)\}:::/g, (_m, label: string) =>
    `<div class="paper-section">${label.trim()}</div>`);

  // Match the following: lines "left | right"
  md = md.replace(/:::match\n([\s\S]*?):::/g, (_m, body: string) => buildMatch(body));

  // Geometric shapes to name: :::shapes  one shape keyword per line
  md = md.replace(/:::shapes\n([\s\S]*?):::/g, (_m, body: string) => buildShapes(body));

  // Addition pyramid: :::pyramid  rows top→bottom, _ marks a blank cell
  md = md.replace(/:::pyramid\n([\s\S]*?):::/g, (_m, body: string) => buildPyramid(body));

  // Row of math sums: :::sums{+}  problems separated by a blank line
  md = md.replace(/:::sums\{(.+?)\}\n([\s\S]*?):::/g, (_m, op: string, body: string) =>
    buildSumRow(op.trim(), body));

  // Vertical math sum: :::sum{+}  operands one per line
  md = md.replace(/:::sum\{(.+?)\}\n([\s\S]*?):::/g, (_m, op: string, body: string) =>
    buildSum(op.trim(), body));

  // Multiple choice: first line = question, "- option" lines follow
  md = md.replace(/:::mcq\n([\s\S]*?):::/g, (_m, body: string) => buildMcq(body));

  // Ruled answer space: :::answer{3}::: or :::answer::: ; :::lines{n}::: alias
  md = md.replace(/:::(?:answer|lines)(?:\{(\d+)\})?:::/g, (_m, n?: string) =>
    buildAnswerLines(n ? parseInt(n) : 1));

  // Cover / chapter fall back to plain headings if present, no banners
  md = md.replace(/:::cover\n([\s\S]*?):::/g, (_m, c: string) => {
    const t = c.trim().split('\n')[0] ?? '';
    return `# ${t}\n`;
  });
  md = md.replace(/:::toc:::/g, '');
  md = md.replace(/:::pagebreak:::/g, '<div class="page-break-visual"></div>');
  return md;
}

function buildPaperHeader(content: string): string {
  const meta: Record<string, string> = {};
  content.trim().split('\n').forEach((line) => {
    const m = line.match(/^(\w+)\s*:\s*(.+)$/);
    if (m) meta[m[1]!.toLowerCase()] = m[2]!.trim();
  });
  const metaRow: string[] = [];
  if (meta.time)  metaRow.push(`<span><strong>Time:</strong> ${meta.time}</span>`);
  if (meta.marks) metaRow.push(`<span><strong>Max Marks:</strong> ${meta.marks}</span>`);
  // Built as a single line (no internal newlines): an empty conditional must
  // never leave a blank/whitespace-only line, which Markdown would treat as the
  // end of the HTML block and mangle the rest of the header.
  const parts = [
    meta.school   ? `<div class="paper-school">${meta.school}</div>` : '',
    meta.title    ? `<div class="paper-title">${meta.title}</div>` : '',
    meta.subtitle ? `<div class="paper-subtitle">${meta.subtitle}</div>` : '',
    metaRow.length ? `<div class="paper-meta">${metaRow.join('')}</div>` : '',
    `<div class="paper-fields"><span class="pf-name">Name: <span class="fill"></span></span><span class="pf-group"><span class="pf-item">Class: <span class="fill"></span></span><span class="pf-item">Date: <span class="fill"></span></span></span></div>`,
  ].filter(Boolean).join('');
  return `<div class="paper-header">${parts}</div>`;
}

/** Bottom-of-paper result box: remarks + guardian's signature on one row. */
function buildResultFooter(): string {
  return `<div class="paper-result"><div class="pr-row"><span class="pr-field"><span class="pr-label">Remarks</span><span class="fill"></span></span><span class="pr-field"><span class="pr-label">Guardian's Signature</span><span class="fill"></span></span></div></div>`;
}

function buildMatch(body: string): string {
  const rows = body.trim().split('\n').map((l) => l.trim()).filter(Boolean)
    .map((l) => l.split('|').map((s) => s.trim()));
  const left = rows.map((r, i) =>
    `<div class="match-item"><span class="m-key">${i + 1}.</span><span class="m-text">${r[0] ?? ''}</span><span class="m-dot"></span></div>`).join('');
  const right = rows.map((r, i) =>
    `<div class="match-item"><span class="m-dot"></span><span class="m-key">${String.fromCharCode(97 + i)}.</span><span class="m-text">${r[1] ?? ''}</span></div>`).join('');
  return `<div class="match-block"><div class="match-col match-left">${left}</div><div class="match-col match-right">${right}</div></div>`;
}

function sumStack(op: string, operands: string[]): string {
  const rows = operands.map((num, i) => {
    const isLast = i === operands.length - 1;
    return `<div class="ms-row"><span class="ms-op">${isLast ? op : ''}</span><span class="ms-num">${num}</span></div>`;
  }).join('');
  return `<div class="math-sum"><div class="ms-stack">${rows}<div class="ms-bar"></div><div class="ms-ans"></div></div></div>`;
}

function buildSum(op: string, body: string): string {
  const operands = body.trim().split('\n').map((l) => l.trim()).filter(Boolean);
  return sumStack(op, operands);
}

/** A row of independent sum problems (blank line separates problems). */
function buildSumRow(op: string, body: string): string {
  const problems = body.trim().split(/\n\s*\n/)
    .map((p) => p.split('\n').map((l) => l.trim()).filter(Boolean))
    .filter((ops) => ops.length > 0);
  const cells = problems.map((ops, i) =>
    `<div class="ms-cell"><span class="ms-label">${labelLetter(i)}</span>${sumStack(op, ops)}</div>`).join('');
  return `<div class="math-sums">${cells}</div>`;
}

function labelLetter(i: number): string {
  return '(' + String.fromCharCode(97 + i) + ')';
}

// ── Geometric shapes (question "name the shape") ───────────────
const SHAPE_SVG: Record<string, string> = {
  triangle:        '<polygon points="50,10 92,90 8,90"/>',
  'right-triangle':'<polygon points="14,12 14,90 90,90"/>',
  square:          '<rect x="16" y="16" width="68" height="68" rx="2"/>',
  rectangle:       '<rect x="6" y="28" width="88" height="44" rx="2"/>',
  circle:          '<circle cx="50" cy="50" r="40"/>',
  oval:            '<ellipse cx="50" cy="50" rx="45" ry="30"/>',
  ellipse:         '<ellipse cx="50" cy="50" rx="45" ry="30"/>',
  semicircle:      '<path d="M8 72 A42 42 0 0 1 92 72 Z"/>',
  diamond:         '<polygon points="50,8 92,50 50,92 8,50"/>',
  rhombus:         '<polygon points="50,8 92,50 50,92 8,50"/>',
  pentagon:        '<polygon points="50,8 90,38 75,88 25,88 10,38"/>',
  hexagon:         '<polygon points="28,12 72,12 94,50 72,88 28,88 6,50"/>',
  star:            '<polygon points="50,6 61,38 95,38 67,58 78,90 50,70 22,90 33,58 5,38 39,38"/>',
  parallelogram:   '<polygon points="28,24 94,24 72,84 6,84"/>',
  trapezium:       '<polygon points="28,24 72,24 94,84 6,84"/>',
  trapezoid:       '<polygon points="28,24 72,24 94,84 6,84"/>',
};

function buildShapes(body: string): string {
  const cells = body.trim().split('\n').map((l) => l.trim()).filter(Boolean).map((name) => {
    const key = name.toLowerCase().replace(/\s+/g, '-');
    const inner = SHAPE_SVG[key] ?? SHAPE_SVG.square;
    return `<div class="shape-cell"><svg class="shape-svg" viewBox="0 0 100 100" width="84" height="84" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round">${inner}</svg><div class="shape-blank"></div></div>`;
  }).join('');
  return `<div class="shapes-row">${cells}</div>`;
}

// ── Addition pyramid (each cell = sum of the two below it) ──────
const BLANK_CELL = /^(?:_+|\?|\.+)$/;

function buildPyramid(body: string): string {
  const rows = body.trim().split('\n').map((l) => l.trim()).filter(Boolean)
    .map((l) => l.split(/\s+/));
  const cell = (tok: string): string =>
    BLANK_CELL.test(tok)
      ? '<span class="pyr-cell blank"></span>'
      : `<span class="pyr-cell">${tok}</span>`;

  const html = rows.map((cells, i) => {
    const row = `<div class="pyr-row">${cells.map(cell).join('<span class="pyr-op">+</span>')}</div>`;
    // Upward arrows from each lower pair into the cell above (between rows).
    if (i === rows.length - 1) return row;
    // One converging pair per upper cell: ↗ from the lower-left box, ↖ from
    // the lower-right box — both pointing UP into the cell above.
    const groups = (rows[i] ?? []).length; // upper row cell count = arrow groups
    const pair = '<span class="pyr-arr"><span>↗</span><span>↖</span></span>';
    const arrows = `<div class="pyr-arrows">${pair.repeat(groups)}</div>`;
    return row + arrows;
  }).join('');

  return `<div class="add-pyramid">${html}</div>`;
}

function buildMcq(body: string): string {
  const lines = body.trim().split('\n').map((l) => l.trimEnd());
  const qLines: string[] = [];
  const opts: string[] = [];
  lines.forEach((l) => {
    const m = l.match(/^\s*-\s+(.*)$/);
    if (m) opts.push(m[1]!);
    else if (l.trim()) qLines.push(l.trim());
  });
  const optsHtml = opts.map((o, i) =>
    `<div class="mcq-opt"><span class="mcq-box"></span><span class="mcq-let">${String.fromCharCode(65 + i)})</span><span>${o}</span></div>`).join('');
  return `<div class="mcq"><div class="mcq-q">${qLines.join(' ')}</div><div class="mcq-opts">${optsHtml}</div></div>`;
}

function buildAnswerLines(n: number): string {
  const lines = Array.from({ length: Math.max(1, n) }, () => '<div class="answer-line"></div>').join('');
  return `<div class="answer-lines">${lines}</div>`;
}

// ── Mode-aware render ──────────────────────────────────────────
/** Render raw Markdown to body HTML for the given document mode. */
export function renderBody(raw: string, mode: DocMode): string {
  const { md, blocks } = extractMermaid(raw);
  let processed: string;
  if (mode === 'book')          processed = processCommonTags(processBookTags(md));
  else if (mode === 'notes')    processed = processCommonTags(processNotesTags(md));
  else                          processed = processCommonTags(processQuestionTags(md));
  const html = injectMermaid(marked.parse(processed), blocks);
  // "### 1.2 Title" → a section-number span themes can colour or hang in the margin.
  return html.replace(/<(h[2-4])([^>]*)>(\d+(?:\.\d+)+)\.?\s+/g, '<$1$2><span class="sn">$3</span>');
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Inline CSS variables that size a page for the chosen paper + margin + font. */
export function pageVars(margin: string, fontSize: string, paper: PaperSize): string {
  const pp = PAPERS[paper];
  const [rw, rh] = pp.ratio.split('/').map((n) => parseFloat(n));
  const bm = effectiveMargin(margin, paper);
  return `--bm:${bm};--bleed:calc(${bm} * .25);--bf:${fontSize};--pw:${pp.width};--par:${pp.ratio};--ph:${((rh ?? 1) / (rw ?? 1)).toFixed(4)}`;
}

function decorHtml(decor: PageDecor): { hdr: string; wm: string; hasHdr: string } {
  const hdr = decor.headerUrl
    ? `<div class="page-header-img"><img src="${decor.headerUrl}" alt="header"></div>` : '';
  const wmClass = decor.wmRotate ? 'watermark-layer wm-rotate' : 'watermark-layer';
  const img = decor.wmUrl
    ? `<div class="${wmClass}" style="opacity:${decor.wmOpacity}"><img src="${decor.wmUrl}" alt="watermark"></div>` : '';
  const draft = decor.wmDraft ? '<div class="watermark-layer wm-text" aria-hidden="true"><span>DRAFT</span></div>' : '';
  const wm = img + draft;
  return { hdr, wm, hasHdr: hdr ? ' has-header' : '' };
}

/** Wrap rendered body HTML in the appropriate page container for the mode. */
export function buildSinglePage(
  bodyHtml: string, theme: BookTheme, margin: string, fontSize: string,
  decor: PageDecor, mode: DocMode,
): string {
  const vars = pageVars(margin, fontSize, decor.paper);
  if (mode === 'book') {
    const { hdr, wm, hasHdr } = decorHtml(decor);
    return `<div class="book-page theme-${theme}${hasHdr}" style="${vars}">
      ${hdr}${wm}<div class="page-inner">${bodyHtml}</div></div>`;
  }
  const modeClass = mode === 'notes' ? 'notes-page' : 'question-page';
  return `<div class="book-page theme-${theme} ${modeClass}" style="${vars}">
    <div class="page-inner">${bodyHtml}</div></div>`;
}

// ── Book pagination (HTML export) ──────────────────────────────
function buildPageHTML(
  nodes: ChildNode[], idx: number, theme: BookTheme,
  margin: string, fontSize: string, decor: PageDecor,
): string {
  const { hdr, wm, hasHdr } = decorHtml(decor);
  const innerContent = nodes.map((n) =>
    n.nodeType === 1 ? (n as Element).outerHTML : (n.nodeValue?.trim() ? n.nodeValue : '')).join('');
  // The cover page carries neither a running header nor a folio.
  const isCover = innerContent.includes('book-cover');
  const head = decor.runHead && !isCover ? `<div class="running-head">${esc(decor.runHead)}</div>` : '';
  const foot = decor.pageNums && !isCover ? `<div class="page-footer">— ${idx} —</div>` : '';
  return `<div class="book-page paged theme-${theme}${hasHdr}${head ? ' has-run-head' : ''}"
    style="${pageVars(margin, fontSize, decor.paper)}" data-pg="${idx}">
    ${hdr}
    ${wm}
    ${head}
    <div class="page-inner">${innerContent}</div>
    ${foot}
  </div>`;
}

/** Split rendered book HTML on .page-break-visual markers into .book-page blocks. */
export function paginate(
  html: string, theme: BookTheme, margin: string, fontSize: string, decor: PageDecor,
): string {
  const temp = document.createElement('div');
  temp.innerHTML = html;
  const children = Array.from(temp.childNodes);

  const sections: ChildNode[][] = [];
  let cur: ChildNode[] = [];
  children.forEach((node) => {
    if (node.nodeType !== 1) {
      if (node.nodeValue?.trim()) cur.push(node);
      return;
    }
    if ((node as Element).classList.contains('page-break-visual')) {
      if (cur.length) sections.push([...cur]);
      cur = [];
    } else {
      cur.push(node);
    }
  });
  if (cur.length) sections.push([...cur]);

  let pageNum = 0;
  return sections.filter((s) => s.length > 0).map((nodes) => {
    pageNum++;
    return buildPageHTML(nodes, pageNum, theme, margin, fontSize, decor);
  }).join('\n');
}

/** Fill any .toc-body elements inside the preview from rendered headings. */
export function generateTOC(previewRoot: HTMLElement): void {
  const tocBodies = previewRoot.querySelectorAll('.toc-body');
  if (!tocBodies.length) return;

  const headings: { tag: string; text: string }[] = [];
  previewRoot.querySelectorAll('.book-page .page-inner').forEach((page) => {
    page.querySelectorAll('h1,h2,h3').forEach((h) => {
      if (h.closest('.book-toc')) return;
      const sn = h.querySelector('.sn')?.textContent ?? '';
      const rest = (h.textContent ?? '').slice(sn.length).trim();
      const text = sn ? `${sn} ${rest}` : rest;
      if (text) headings.push({ tag: h.tagName.toLowerCase(), text });
    });
  });

  const items = headings.length ? headings.map(({ tag, text }) =>
    `<li class="${tag === 'h3' ? 'toc-l3' : 'toc-l1'}">${esc(text)}</li>`).join('')
    : '<li class="toc-l3"><em>No headings found.</em></li>';

  const listHtml = `<ol>${items}</ol>`;
  tocBodies.forEach((b) => { (b as HTMLElement).innerHTML = listHtml; });
}

/**
 * Highlight all code blocks inside a root, then wrap every source line in a
 * <span class="ln"> so long lines wrap cleanly in print and themes can number lines.
 */
export function highlightCode(root: ParentNode): void {
  root.querySelectorAll('pre code').forEach((b) => {
    if ((b as HTMLElement).dataset.lines) return;
    hljs.highlightElement(b);
    b.innerHTML = splitCodeLines(b.innerHTML);
    (b as HTMLElement).dataset.lines = '1';
  });
}

/** Split highlighted HTML into one span per line, closing and reopening spans that cross a newline. */
export function splitCodeLines(html: string): string {
  const lines: string[] = [];
  const open: string[] = [];
  let cur = '';
  const re = /(<span\b[^>]*>)|(<\/span>)|([^<]+)|(<[^>]*>)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[1]) { open.push(m[1]); cur += m[1]; }
    else if (m[2]) { open.pop(); cur += m[2]; }
    else if (m[3] !== undefined) {
      const parts = m[3].split('\n');
      parts.forEach((part, i) => {
        if (i > 0) { lines.push(cur + '</span>'.repeat(open.length)); cur = open.join(''); }
        cur += part;
      });
    } else cur += m[4];
  }
  lines.push(cur);
  // A trailing newline leaves an empty last line (possibly just reopened spans).
  if (lines.length > 1 && lines[lines.length - 1]!.replace(/<[^>]*>/g, '') === '') lines.pop();
  return lines.map((l) => `<span class="ln">${l.replace(/<[^>]*>/g, '') === '' ? l + ' ' : l}</span>`).join('');
}

/** Diagrams taller than this are scaled down to fit (≈ 14 cm). */
const MAX_DIAGRAM_PX = 530;

/** Keep tall diagrams within one page: cap the rendered height, keeping the aspect ratio. */
export function fitDiagram(svg: SVGSVGElement): void {
  const vb = svg.viewBox?.baseVal;
  if (!vb || !vb.width || !vb.height) return;
  const natural = parseFloat(svg.style.maxWidth) || vb.width;
  const capW = (vb.width * MAX_DIAGRAM_PX) / vb.height;
  if (capW < natural) svg.style.maxWidth = `${Math.round(capW)}px`;
}

let mermaidKey = '';

/** Point Mermaid at a theme's palette and fonts (only re-initialises when it changes). */
export function useMermaidTheme(theme: string, dark = false): boolean {
  if (typeof mermaid === 'undefined' || !mermaid) return false;
  const key = `${theme}:${dark ? 'dark' : 'light'}`;
  if (key !== mermaidKey) {
    mermaid.initialize(mermaidConfig(theme, dark));
    mermaidKey = key;
  }
  return true;
}

/** Render any unprocessed .mermaid diagrams inside a root element in the theme's style. */
export async function renderMermaid(root: HTMLElement, theme: BookTheme): Promise<void> {
  if (!root.querySelector('.mermaid:not([data-processed])')) return;
  await ensureThemeFonts(theme);
  if (!useMermaidTheme(theme)) return;
  const nodes = root.querySelectorAll('.mermaid:not([data-processed])');
  if (!nodes.length) return;
  try {
    await mermaid!.run({ nodes });
  } catch { /* invalid diagram — Mermaid shows its error graphic */ }
  root.querySelectorAll<SVGSVGElement>('.mermaid svg').forEach(fitDiagram);
}

let renderSeq = 0;

/**
 * Render every .mermaid block in a detached root to inline SVG (for the HTML
 * and EPUB exports). Returns the SVG elements in document order; a diagram
 * that fails to parse is left as its source text.
 */
export async function renderDiagramsInto(root: ParentNode, theme: BookTheme, dark = false): Promise<SVGSVGElement[]> {
  const blocks = Array.from(root.querySelectorAll<HTMLElement>('.mermaid'));
  if (!blocks.length) return [];
  await ensureThemeFonts(theme);
  if (!useMermaidTheme(theme, dark)) return [];
  const out: SVGSVGElement[] = [];
  for (const el of blocks) {
    const src = el.textContent ?? '';
    try {
      const { svg } = await mermaid!.render(`bc-export-${++renderSeq}`, src);
      el.innerHTML = svg;
      el.setAttribute('data-processed', 'true');
      const node = el.querySelector('svg');
      if (node) { fitDiagram(node); out.push(node); }
    } catch {
      el.classList.add('mermaid-src');
    }
  }
  // Leave Mermaid configured for the on-screen pages again.
  if (dark) mermaidKey = '';
  return out;
}
