// ════════════════════════════════════════════════════════════════
//  BookCraft book themes — the single source of truth for how a book
//  looks in the preview, in print / PDF, in the HTML export and in EPUB.
//
//  Each theme is a set of design tokens (fonts, sizes, colours) plus a
//  few structural overrides. The same CSS is emitted twice:
//   • bookCss()  — scoped to .book-page.theme-<id>, tokens as custom
//                  properties (preview, print window, HTML export);
//   • epubCss()  — unscoped, every var() replaced by its value, because
//                  many e-reader engines do not support custom properties.
//  Pages are always white; the dark palettes are used only for EPUB.
//  Design spec: design-proposals/bookcraft-themes.html.
// ════════════════════════════════════════════════════════════════

export type ThemeId = 'blueprint' | 'sketchbook' | 'folio' | 'monograph' | 'codex' | 'clarity';

type Tokens = Record<string, string>;
export type MermaidConfig = Record<string, unknown>;

export interface ThemeDef {
  id: ThemeId;
  label: string;
  /** Short description for the theme picker. */
  subtitle: string;
  /** Google Fonts CSS for the browser (variable fonts, woff2). */
  fontsUrl: string;
  /** Google Fonts CSS with discrete weights only — fetched server-side as TTF for EPUB embedding. */
  epubFontsUrl: string;
  /** Font stack for print margin boxes (running head, page numbers). */
  uiFont: string;
  /** Family Mermaid labels use — loaded before diagrams render, embedded into diagram images. */
  diagramFont: string;
  tokens: Tokens;
  dark: Tokens;
  /** Structural overrides; `.T` is replaced by the theme scope. */
  css: string;
  mermaid: MermaidConfig;
  mermaidDark: MermaidConfig;
}

const GF = 'https://fonts.googleapis.com/css2?';

// ── Shared defaults ──────────────────────────────────────────────
const DEFAULTS: Tokens = {
  paper: '#fff', ink: '#1a1a1a', 'ink-strong': 'var(--t-ink)', 'head-ink': 'var(--t-ink)',
  accent: '#1a4fd0', 'on-accent': '#fff', muted: '#666', rule: '#ddd', line: '#ccc', big: 'var(--t-accent)',
  body: 'Georgia, serif', head: 'var(--t-body)', ui: 'system-ui, sans-serif', mono: 'ui-monospace, monospace', tbl: 'var(--t-ui)',
  scale: '1', lh: '1.5', pgap: '.6em', align: 'left', strong: '700',
  hw: '700', h3w: 'var(--t-hw)', htrack: '-.01em',
  h1s: '2.3em', h2s: '1.55em', h3s: '1.22em', h4s: '1.05em', cts: '2.4em', 'cover-s': '3.1em',
  'cover-align': 'flex-start', 'cover-talign': 'left',
  code: '.87em', icode: '.9em', fsa: 'none',
  'code-bg': '#f6f6f6', 'code-ink': 'var(--t-ink)', 'code-border': '0 solid transparent', 'code-bar': 'var(--t-code-border)', 'code-r': '0',
  'icode-bg': '#f1f1f1', 'icode-ink': 'var(--t-ink)',
  kw: '#0b3d91', ty: '#6929c4', st: '#0e6e3a', nu: '#a2191f', fn: 'var(--t-ink)', cm: '#5c6670', kww: '600', fnw: '500', lnc: 'transparent',
  tsz: '.9em', 't-top': '1.2pt solid var(--t-ink)', 't-mid': '.6pt solid var(--t-ink)', 't-row': '.4pt solid var(--t-rule)',
  'th-ink': 'var(--t-ink)', 'th-bg': 'transparent', thw: '600', 'th-track': '0', zebra: 'transparent',
  'fig-bg': 'transparent', 'fig-border': '0 solid transparent', 'fig-r': '0', 'fig-pad': '.4em 0',
  'cap-bg': 'transparent', 'cap-ink': 'var(--t-muted)', 'cap-file': 'var(--t-ink)',
  'quote-bar': '2pt solid var(--t-accent)', 'quote-ink': 'var(--t-muted)', 'quote-style': 'italic',
  'mark-bg': '#fff3a8', 'mark-ink': 'var(--t-ink)',
  'callout-r': '0 4px 4px 0', 'callout-bar': '3pt',
};

// Callout colours are semantic (info / warning / danger / tip / note) and shared by every theme.
const CALLOUTS_LIGHT: Tokens = {
  'info-bg': '#eff6ff', 'info-bar': '#2563eb', 'info-ink': '#1e3a5f',
  'warning-bg': '#fffbeb', 'warning-bar': '#d97706', 'warning-ink': '#713f12',
  'danger-bg': '#fff1f2', 'danger-bar': '#e11d48', 'danger-ink': '#881337',
  'tip-bg': '#f0fdf4', 'tip-bar': '#16a34a', 'tip-ink': '#14532d',
  'note-bg': '#faf5ff', 'note-bar': '#9333ea', 'note-ink': '#581c87',
  'side-bg': '#f7f7f8', 'side-bar': '#6b7280', 'side-ink': 'var(--t-ink)',
};
const CALLOUTS_DARK: Tokens = {
  'info-bg': '#13233a', 'info-bar': '#60a5fa', 'info-ink': '#d4e6ff',
  'warning-bg': '#2b2210', 'warning-bar': '#f59e0b', 'warning-ink': '#fde9b8',
  'danger-bg': '#2d1418', 'danger-bar': '#fb7185', 'danger-ink': '#ffd5db',
  'tip-bg': '#11261a', 'tip-bar': '#4ade80', 'tip-ink': '#cdf5d9',
  'note-bg': '#22172e', 'note-bar': '#c084fc', 'note-ink': '#ecdcff',
  'side-bg': 'rgba(255,255,255,.05)', 'side-bar': '#9ca3af', 'side-ink': 'var(--t-ink)',
};

// ── Shared book structure (`.B` = the page / EPUB body) ──────────
const BASE = String.raw`
.B{font-family:var(--t-body);line-height:var(--t-lh);color:var(--t-ink);font-optical-sizing:auto;font-kerning:normal;text-rendering:optimizeLegibility}
.B p{margin:0 0 var(--t-pgap);text-align:var(--t-align);hyphens:auto;text-wrap:pretty;orphans:3;widows:3}
.B a{color:var(--t-accent);text-decoration:underline;text-decoration-thickness:.06em;text-underline-offset:.15em}
.B strong,.B b{font-weight:var(--t-strong);color:var(--t-ink-strong)}
.B h1,.B h2,.B h3,.B h4{font-family:var(--t-head);color:var(--t-head-ink);font-weight:var(--t-hw);letter-spacing:var(--t-htrack);line-height:1.18;text-wrap:balance;break-after:avoid;page-break-after:avoid}
.B h1{font-size:var(--t-h1s);margin:0 0 .5em}
.B h2{font-size:var(--t-h2s);margin:1.5em 0 .5em}
.B h3{font-size:var(--t-h3s);font-weight:var(--t-h3w);margin:1.3em 0 .45em}
.B h4{font-size:var(--t-h4s);font-weight:var(--t-h3w);margin:1.1em 0 .35em}
.B h1:first-child,.B h2:first-child,.B h3:first-child{margin-top:0}
.B .sn{color:var(--t-accent);margin-right:.4em;font-variant-numeric:lining-nums tabular-nums}
.B ul,.B ol{margin:.35em 0 var(--t-pgap);padding-left:1.5em}
.B li{margin:.2em 0}
.B li::marker{color:var(--t-accent)}
.B blockquote{margin:1em 0;padding:.15em 0 .15em 1.1em;border-left:var(--t-quote-bar);color:var(--t-quote-ink);font-style:var(--t-quote-style)}
.B blockquote p{margin:0 0 .4em;text-align:left}
.B blockquote p:last-child{margin:0}
.B hr{border:0;border-top:.75pt solid var(--t-line);margin:1.6em auto;width:40%}
.B mark{background:var(--t-mark-bg);color:var(--t-mark-ink);padding:0 .15em;border-radius:2px}
.B kbd{font-family:var(--t-mono);font-size:.82em;background:var(--t-paper);color:var(--t-ink);border-top:.75pt solid var(--t-line);border-right:.75pt solid var(--t-line);border-left:.75pt solid var(--t-line);border-bottom:1.75pt solid var(--t-line);border-radius:3px;padding:.05em .4em;white-space:nowrap}
.B img{max-width:100%;height:auto;display:block;margin:.8em auto}

.B code{font-family:var(--t-mono);font-size:var(--t-icode);font-size-adjust:var(--t-fsa);background:var(--t-icode-bg);color:var(--t-icode-ink);padding:.06em .3em;border-radius:.22em;font-variant-ligatures:none;overflow-wrap:break-word}
.B pre{margin:.8em 0 1em;font-family:var(--t-mono);font-size:var(--t-code);line-height:1.48;background:var(--t-code-bg);color:var(--t-code-ink);border-top:var(--t-code-border);border-right:var(--t-code-border);border-bottom:var(--t-code-border);border-left:var(--t-code-bar);border-radius:var(--t-code-r);padding:.85em 1em;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:4;font-variant-ligatures:none;text-align:left;break-inside:avoid;page-break-inside:avoid}
.B pre code{font:inherit;font-size:1em;font-size-adjust:none;background:none;color:inherit;padding:0;border:0;border-radius:0;white-space:inherit;overflow-wrap:inherit}
.B pre .ln{display:block}
.B .hljs-keyword,.B .hljs-literal,.B .hljs-selector-tag,.B .hljs-name,.B .hljs-section,.B .hljs-doctag,.B .hljs-template-tag,.B .hljs-variable.language_{color:var(--t-kw);font-weight:var(--t-kww)}
.B .hljs-type,.B .hljs-built_in,.B .hljs-title.class_,.B .hljs-selector-class,.B .hljs-selector-id,.B .hljs-attr,.B .hljs-attribute{color:var(--t-ty)}
.B .hljs-string,.B .hljs-regexp,.B .hljs-template-variable,.B .hljs-addition,.B .hljs-symbol,.B .hljs-char{color:var(--t-st)}
.B .hljs-number,.B .hljs-deletion,.B .hljs-bullet,.B .hljs-link{color:var(--t-nu)}
.B .hljs-title,.B .hljs-title.function_{color:var(--t-fn);font-weight:var(--t-fnw)}
.B .hljs-comment,.B .hljs-quote{color:var(--t-cm);font-style:italic}
.B .hljs-meta,.B .hljs-meta .hljs-string{color:var(--t-cm);font-weight:400}
.B .hljs-emphasis{font-style:italic}
.B .hljs-strong{font-weight:700}

.B pre,.B .listing,.B .mermaid,.B table,.B .book-figure,.B .diagram{clear:both}
.B .listing{margin:.9em 0 1em;break-inside:avoid;page-break-inside:avoid}
.B .listing pre{margin:0}
.B .listing-cap{font-family:var(--t-ui);font-size:.84em;line-height:1.3;color:var(--t-cap-ink);background:var(--t-cap-bg);margin:0 0 .35em}
.B .listing-cap .file{font-family:var(--t-mono);color:var(--t-cap-file)}

.B .mermaid{margin:1em 0 1.1em;text-align:center;background:var(--t-fig-bg);border:var(--t-fig-border);border-radius:var(--t-fig-r);padding:var(--t-fig-pad);break-inside:avoid;page-break-inside:avoid}
.B .mermaid svg{display:block;margin:0 auto;height:auto;max-width:100%}
.B .diagram{margin:1em 0 1.1em;text-align:center}
.B .diagram img{margin:0 auto;max-width:100%}
.B .book-figure{margin:1.2em 0;text-align:center;break-inside:avoid;page-break-inside:avoid}
.B .book-figure img{margin:0 auto}
.B figcaption{font-family:var(--t-ui);font-size:.86em;line-height:1.4;color:var(--t-muted);margin-top:.5em}
.B figcaption b{color:var(--t-accent);font-weight:700;margin-right:.3em}

.B table{width:100%;border-collapse:collapse;margin:1em 0 1.2em;font-family:var(--t-tbl);font-size:var(--t-tsz);line-height:1.35;font-variant-numeric:tabular-nums lining-nums;border-top:var(--t-t-top);border-bottom:var(--t-t-top);break-inside:avoid;page-break-inside:avoid}
.B th{text-align:left;vertical-align:bottom;font-weight:var(--t-thw);padding:.5em .65em;border-bottom:var(--t-t-mid);color:var(--t-th-ink);background:var(--t-th-bg);letter-spacing:var(--t-th-track)}
.B td{padding:.45em .65em;vertical-align:top;border-bottom:var(--t-t-row)}
.B tbody tr:last-child td{border-bottom:0}
.B tbody tr:nth-child(even){background:var(--t-zebra)}
.B td code{white-space:nowrap}

.B .callout{margin:1em 0;padding:.7em 1em .7em 2.6em;position:relative;font-size:.95em;line-height:1.5;border-left:var(--t-callout-bar) solid;border-radius:var(--t-callout-r);break-inside:avoid;page-break-inside:avoid}
.B .callout::before{position:absolute;left:.9em;top:.68em;font-size:1.05em;line-height:1.3;font-style:normal}
.B .callout p{margin:0 0 .35em;text-align:left}
.B .callout p:last-child{margin:0}
.B .callout strong{color:inherit}
.B .c-info{background:var(--t-info-bg);border-left-color:var(--t-info-bar);color:var(--t-info-ink)}
.B .c-info::before{content:'ℹ';color:var(--t-info-bar)}
.B .c-warning{background:var(--t-warning-bg);border-left-color:var(--t-warning-bar);color:var(--t-warning-ink)}
.B .c-warning::before{content:'⚠';color:var(--t-warning-bar)}
.B .c-danger{background:var(--t-danger-bg);border-left-color:var(--t-danger-bar);color:var(--t-danger-ink)}
.B .c-danger::before{content:'✕';color:var(--t-danger-bar)}
.B .c-tip{background:var(--t-tip-bg);border-left-color:var(--t-tip-bar);color:var(--t-tip-ink)}
.B .c-tip::before{content:'✦';color:var(--t-tip-bar)}
.B .c-note{background:var(--t-note-bg);border-left-color:var(--t-note-bar);color:var(--t-note-ink)}
.B .c-note::before{content:'✎';color:var(--t-note-bar)}
.B .c-sidebar{float:right;clear:right;width:42%;margin:.2em 0 1em 1.3em;padding:.7em .9em;font-size:.87em;background:var(--t-side-bg);border-left-color:var(--t-side-bar);color:var(--t-side-ink)}
.B .c-sidebar::before{content:none}
.B .two-col{column-count:2;column-gap:2em;margin:1em 0}

.B .book-toc{margin:.5em 0 1.5em}
.B .toc-title{font-family:var(--t-head);font-weight:var(--t-hw);font-size:var(--t-h2s);color:var(--t-head-ink);letter-spacing:var(--t-htrack);margin:0 0 .7em}
.B .book-toc ol{list-style:none;margin:0;padding:0}
.B .book-toc li{margin:0;padding:.32em 0;border-bottom:.5pt solid var(--t-rule)}
.B .book-toc .toc-l1{font-weight:600;color:var(--t-ink)}
.B .book-toc .toc-l3{padding-left:1.6em;color:var(--t-muted);font-size:.95em}

.B .chapter-break{margin:0 0 1.6em;break-after:avoid;page-break-after:avoid}
.B .cn-line{font-family:var(--t-ui);font-size:.8em;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--t-accent)}
.B .cn-pad,.B .cn-roman{display:none}
.B .chapter-title{font-family:var(--t-head);font-weight:var(--t-hw);font-size:var(--t-cts);line-height:1.1;color:var(--t-head-ink);letter-spacing:var(--t-htrack);margin:.15em 0 0;text-wrap:balance}

.B .book-cover{display:flex;flex-direction:column;justify-content:center;align-items:var(--t-cover-align);text-align:var(--t-cover-talign);padding:2.2em 0 1.6em;margin:0 0 2.2em;border-bottom:.5pt solid var(--t-rule);color:var(--t-ink)}
.B .book-cover-ornament{display:none}
.B .book-cover-title{font-family:var(--t-head);font-weight:var(--t-hw);font-size:var(--t-cover-s);line-height:1.06;color:var(--t-head-ink);letter-spacing:var(--t-htrack);text-wrap:balance;margin:0 0 .3em}
.B .book-cover-subtitle{font-family:var(--t-body);font-style:italic;font-size:1.25em;line-height:1.35;color:var(--t-muted);max-width:30em;margin:0 0 1.3em}
.B .book-cover-rule{width:3.2cm;height:0;border-top:2pt solid var(--t-accent);margin:0 0 1.3em}
.B .book-cover-author{font-family:var(--t-ui);font-size:.9em;letter-spacing:.18em;text-transform:uppercase;color:var(--t-ink)}
`;

// ── The six themes, in picker order ──────────────────────────────
export const THEMES: ThemeDef[] = [
  {
    id: 'blueprint', label: 'Blueprint', subtitle: 'Engineering · IBM Plex',
    fontsUrl: GF + 'family=IBM+Plex+Serif:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Sans+Condensed:wght@500;600&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400&display=swap',
    epubFontsUrl: GF + 'family=IBM+Plex+Serif:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Sans:wght@400;600&family=IBM+Plex+Mono:wght@400;600',
    uiFont: "'IBM Plex Sans', system-ui, sans-serif", diagramFont: 'IBM Plex Sans',
    tokens: {
      body: "'IBM Plex Serif', Georgia, serif", head: "'IBM Plex Sans', system-ui, sans-serif", ui: "'IBM Plex Sans', system-ui, sans-serif",
      mono: "'IBM Plex Mono', ui-monospace, monospace", tbl: "'IBM Plex Sans Condensed', 'IBM Plex Sans', sans-serif",
      scale: '.9455', lh: '1.56', ink: '#161b26', 'head-ink': '#0b2f6b', accent: '#0b5cd5', muted: '#5c6670', rule: '#d5e2f5', line: '#c6d8f3',
      hw: '600', h1s: '2.3em', h2s: '1.55em', h3s: '1.25em', cts: '2.5em',
      code: '.885em', icode: '.9em', 'code-bg': '#f3f7fd', 'code-border': '.75pt solid #c6d8f3', 'code-r': '3px',
      'icode-bg': '#eef3fc', 'icode-ink': '#0b2f6b', kw: '#0b3d91', ty: '#6929c4', st: '#0e6e3a', nu: '#a2191f', fn: '#161b26', cm: '#5c6670',
      tsz: '.904em', 't-top': '.9pt solid #0b2f6b', 't-mid': '.6pt solid #0b2f6b', 'th-ink': '#0b2f6b', 'th-track': '.03em',
      'fig-bg': 'radial-gradient(circle, #c9d8ef .6px, transparent .8px) 0 0 / 9px 9px, #fbfcff', 'fig-border': '.75pt solid #c6d8f3', 'fig-r': '3px', 'fig-pad': '.8em .6em',
      'cap-bg': '#0b2f6b', 'cap-ink': '#dbe7fb', 'cap-file': '#fff', 'quote-bar': '2pt solid #0b5cd5',
      'tip-bg': '#f3f7fd', 'tip-bar': '#0b5cd5', 'tip-ink': '#161b26', 'callout-r': '0 3px 3px 0',
    },
    dark: {
      paper: '#0d1420', ink: '#d7deea', 'head-ink': '#a9c8ff', accent: '#6aa6ff', 'on-accent': '#0d1420', muted: '#8d99ab', rule: '#22324a', line: '#263955',
      'code-bg': '#111c2e', 'code-border': '.75pt solid #263955', 'icode-bg': '#16233a', 'icode-ink': '#bcd4ff',
      kw: '#86b6ff', ty: '#c9a8ff', st: '#7fd6a2', nu: '#ff9e94', fn: '#eef3fb', cm: '#8d99ab',
      't-top': '.9pt solid #a9c8ff', 't-mid': '.6pt solid #a9c8ff', 'th-ink': '#a9c8ff',
      'fig-bg': '#0f1828', 'fig-border': '.75pt solid #263955', 'cap-bg': '#18315c', 'quote-bar': '2pt solid #6aa6ff',
      'tip-bg': '#111c2e', 'tip-bar': '#6aa6ff', 'tip-ink': '#d7deea', 'mark-bg': '#3d3510', 'mark-ink': '#fff3b0',
    },
    css: String.raw`
.T .chapter-break{display:grid;grid-template-columns:auto 1fr;column-gap:.5em;align-items:end;border-bottom:.75pt solid var(--t-line);padding-bottom:.8em}
.T .cn-line{display:contents}
.T .cn-label{grid-column:1 / -1;font-family:var(--t-mono);font-size:.8em;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:var(--t-accent)}
.T .cn-num{grid-row:2;font-family:var(--t-mono);font-weight:600;font-size:5.4em;line-height:1;letter-spacing:-.04em;color:var(--t-accent)}
.T .cn-pad{display:inline}
.T .chapter-title{grid-row:2;align-self:end;padding-bottom:.15em}
.T h3,.T h4{position:relative}
.T h3 .sn,.T h4 .sn{position:absolute;right:100%;top:.12em;margin-right:.7em;font-family:var(--t-mono);font-weight:500;font-size:.86em}
.T .listing-cap{margin:0;padding:.42em .85em;border-radius:3px 3px 0 0;font-family:var(--t-mono);font-size:.8em;letter-spacing:.04em}
.T .listing pre{border-radius:0 0 3px 3px}
.T .book-cover{border-left:3pt solid var(--t-accent);padding-left:1.2em}
.T .book-cover-author{font-family:var(--t-mono);letter-spacing:.12em}
`,
    mermaid: {
      look: 'classic',
      themeVariables: { primaryColor: '#e8f0fe', primaryBorderColor: '#0b3d91', primaryTextColor: '#0b2f6b', secondaryColor: '#dbe7fb', tertiaryColor: '#ffffff', lineColor: '#0b3d91', edgeLabelBackground: '#fbfcff', noteBkgColor: '#fff8e1', noteBorderColor: '#c9a227' },
    },
    mermaidDark: {
      look: 'classic',
      themeVariables: { darkMode: true, background: '#0d1420', primaryColor: '#132540', primaryBorderColor: '#6aa6ff', primaryTextColor: '#e6eefc', secondaryColor: '#16233a', tertiaryColor: '#0d1420', lineColor: '#6aa6ff', textColor: '#d7deea', edgeLabelBackground: '#0f1828' },
    },
  },

  {
    id: 'sketchbook', label: 'Sketchbook', subtitle: 'Hand-drawn · friendly',
    fontsUrl: GF + 'family=Shantell+Sans:ital,wght,BNCE,INFM@0,300..800,-100..100,0..100;1,300..800,-100..100,0..100&family=Caveat:wght@500..700&family=JetBrains+Mono:ital,wght@0,400..700;1,400&display=swap',
    epubFontsUrl: GF + 'family=Shantell+Sans:ital,wght@0,400;0,700;1,400&family=Caveat:wght@700&family=JetBrains+Mono:wght@400;600',
    uiFont: "'Shantell Sans', system-ui, sans-serif", diagramFont: 'Shantell Sans',
    tokens: {
      body: "'Shantell Sans', system-ui, sans-serif", head: "'Caveat', cursive", ui: "'Shantell Sans', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
      scale: '.9455', lh: '1.55', ink: '#2b2a33', 'head-ink': '#2b2a33', accent: '#d6336c', muted: '#6f6d7a', rule: '#8f8d99', line: '#2b2a33',
      hw: '700', htrack: '0', h1s: '3em', h2s: '2.2em', h3s: '1.8em', h4s: '1.4em', cts: '3.45em', 'cover-s': '4.4em',
      code: '.865em', icode: '.9em', 'code-bg': '#fff', 'code-border': '1.3pt solid #2b2a33', 'code-r': '7px 9px 6px 10px',
      'icode-bg': '#fff3a8', 'icode-ink': '#2b2a33', kw: '#c2255c', ty: '#1864ab', st: '#237032', nu: '#b8400b', fn: '#2b2a33', cm: '#64626e',
      't-top': '1.3pt solid #2b2a33', 't-mid': '1.3pt solid #2b2a33', 't-row': '.6pt dashed #8f8d99',
      'fig-pad': '.3em 0', 'mark-bg': '#ffe066', 'cap-ink': '#2b2a33', 'quote-bar': '1.3pt solid #2b2a33', 'quote-ink': '#2b2a33',
      'tip-bg': '#fff3a8', 'tip-bar': '#2b2a33', 'tip-ink': '#2b2a33', 'callout-r': '7px 10px 6px 11px', 'callout-bar': '1.3pt',
    },
    dark: {
      paper: '#1f1e26', ink: '#ecebf2', 'head-ink': '#f4f3f8', accent: '#ff8fb1', 'on-accent': '#1f1e26', muted: '#aeacba', rule: '#6a6876', line: '#ecebf2',
      'code-bg': '#27262f', 'code-border': '1.3pt solid #d9d7e3', 'icode-bg': '#4a4426', 'icode-ink': '#fff3b0',
      kw: '#ff8fb1', ty: '#74c0fc', st: '#8ce99a', nu: '#ffc078', fn: '#f4f3f8', cm: '#aeacba',
      't-top': '1.3pt solid #ecebf2', 't-mid': '1.3pt solid #ecebf2', 't-row': '.6pt dashed #6a6876',
      'mark-bg': 'rgba(255,224,102,.3)', 'mark-ink': '#fff8d6', 'cap-ink': '#ecebf2', 'quote-bar': '1.3pt solid #ecebf2', 'quote-ink': '#ecebf2',
      'tip-bg': '#3d3722', 'tip-bar': '#ecebf2', 'tip-ink': '#ecebf2',
    },
    css: String.raw`
.T{font-variation-settings:'INFM' 55, 'BNCE' 0}
.T h1,.T h2,.T h3,.T h4{line-height:1.05}
.T .cn-line{font-family:var(--t-head);font-size:1.65em;font-weight:700;letter-spacing:.02em;text-transform:none}
.T .cn-num::after{content:' \2192'}
.T .chapter-title{display:inline;line-height:1.12;padding:0 .1em;background:linear-gradient(transparent 55%, var(--t-mark-bg) 55%, var(--t-mark-bg) 88%, transparent 88%);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.T .listing-cap{font-family:var(--t-head);font-size:1.45em;line-height:1.1}
.T .listing-cap .file{font-size:.55em}
.T .callout{border:1.3pt solid var(--t-line)}
.T .c-tip{transform:rotate(-.6deg);box-shadow:2px 4px 0 rgba(0,0,0,.07)}
.T figcaption{font-family:var(--t-head);font-size:1.35em}
.T table{border-left:1.3pt solid var(--t-line);border-right:1.3pt solid var(--t-line)}
.T th{font-family:var(--t-head);font-size:1.4em;font-weight:700;padding:.15em .6em}
.T .toc-title{font-size:2.4em}
.T .book-cover-title{display:inline;padding:0 .1em;background:linear-gradient(transparent 55%, var(--t-mark-bg) 55%, var(--t-mark-bg) 88%, transparent 88%)}
.T .book-cover-rule{border-top:2pt dashed var(--t-accent)}
`,
    mermaid: {
      look: 'handDrawn', handDrawnSeed: 7,
      themeVariables: { primaryColor: '#fff9db', primaryBorderColor: '#2b2a33', primaryTextColor: '#2b2a33', secondaryColor: '#ffe3ec', tertiaryColor: '#ffffff', lineColor: '#2b2a33', edgeLabelBackground: '#ffffff' },
    },
    mermaidDark: {
      look: 'handDrawn', handDrawnSeed: 7,
      themeVariables: { darkMode: true, background: '#1f1e26', primaryColor: '#2d2b36', primaryBorderColor: '#ecebf2', primaryTextColor: '#f4f3f8', secondaryColor: '#3a2a33', tertiaryColor: '#1f1e26', lineColor: '#ecebf2', textColor: '#ecebf2', edgeLabelBackground: '#1f1e26' },
    },
  },

  {
    id: 'folio', label: 'Folio', subtitle: 'Classic serif · Source',
    fontsUrl: GF + 'family=Source+Serif+4:ital,opsz,wght@0,8..60,300..800;1,8..60,300..800&family=Source+Sans+3:ital,wght@0,400..700;1,400..700&family=Source+Code+Pro:ital,wght@0,400..700;1,400&display=swap',
    epubFontsUrl: GF + 'family=Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400&family=Source+Sans+3:wght@400;600&family=Source+Code+Pro:wght@400;600',
    uiFont: "'Source Sans 3', system-ui, sans-serif", diagramFont: 'Source Sans 3',
    tokens: {
      body: "'Source Serif 4', Georgia, serif", head: "'Source Serif 4', Georgia, serif", ui: "'Source Sans 3', system-ui, sans-serif",
      mono: "'Source Code Pro', ui-monospace, monospace",
      scale: '1', lh: '1.5', align: 'justify', ink: '#1c1a17', 'ink-strong': '#0f0e0c', 'head-ink': '#14213d', accent: '#8c1c13', muted: '#6b645a', rule: '#d9cfbd', line: '#cbbd9f',
      hw: '600', h1s: '2.4em', h2s: '1.6em', h3s: '1.23em', cts: '2.55em',
      code: '.855em', icode: '.9em', fsa: 'ex-height .47', 'code-bg': '#f7f4ee', 'code-bar': '2pt solid #cbbd9f',
      'icode-bg': '#f3efe6', 'icode-ink': '#14213d', kw: '#8c1c13', ty: '#14213d', st: '#2f6b3a', nu: '#8a4b08', fn: '#0f0e0c', cm: '#6d665c',
      tsz: '.855em', 'quote-bar': '1.5pt solid #b08d57', 'cover-align': 'center', 'cover-talign': 'center',
      'tip-bg': '#f7f2e7', 'tip-bar': '#b08d57', 'tip-ink': '#1c1a17',
    },
    dark: {
      paper: '#1a1714', ink: '#e8e1d6', 'ink-strong': '#fff8ec', 'head-ink': '#ecdcbc', accent: '#e8836c', 'on-accent': '#1a1714', muted: '#aaa094', rule: '#3a342c', line: '#5a4f3f',
      'code-bg': '#221e1a', 'code-bar': '2pt solid #5a4f3f', 'icode-bg': '#2b261f', 'icode-ink': '#f0e3c8',
      kw: '#f2917f', ty: '#ecdcbc', st: '#a9cc8f', nu: '#e9b46e', fn: '#fbf6ee', cm: '#aaa094',
      'tip-bg': '#241f19', 'tip-bar': '#b08d57', 'tip-ink': '#e8e1d6', 'mark-bg': '#4a3f1c', 'mark-ink': '#fff3d6',
    },
    css: String.raw`
.T .chapter-break{border-top:.75pt solid var(--t-ink);padding-top:.9em}
.T .cn-line{font-weight:400;font-size:1em;letter-spacing:.16em;font-variant:small-caps;text-transform:lowercase}
.T .cn-num{display:block;font-family:var(--t-head);font-weight:300;font-size:3.6em;line-height:1;letter-spacing:0;font-variant:normal;margin:.1em 0 .05em;font-variation-settings:'opsz' 60}
.T .chapter-title{font-variation-settings:'opsz' 48}
.T h3{font-variation-settings:'opsz' 20}
.T th{font-variant:small-caps;text-transform:lowercase;letter-spacing:.06em;font-size:1.07em}
.T .book-cover-title{font-variation-settings:'opsz' 60}
`,
    mermaid: {
      look: 'classic',
      themeVariables: { primaryColor: '#f7f4ee', primaryBorderColor: '#14213d', primaryTextColor: '#1c1a17', secondaryColor: '#efe6d6', tertiaryColor: '#ffffff', lineColor: '#5b5348', edgeLabelBackground: '#ffffff' },
    },
    mermaidDark: {
      look: 'classic',
      themeVariables: { darkMode: true, background: '#1a1714', primaryColor: '#2b261f', primaryBorderColor: '#ecdcbc', primaryTextColor: '#f3ece0', secondaryColor: '#2b261f', tertiaryColor: '#1a1714', lineColor: '#e8836c', textColor: '#e8e1d6', edgeLabelBackground: '#1a1714' },
    },
  },

  {
    id: 'monograph', label: 'Monograph', subtitle: 'Swiss · bold sans',
    fontsUrl: GF + 'family=Inter:ital,opsz,wght@0,14..32,400..900;1,14..32,400..800&family=Inter+Tight:wght@600..900&family=JetBrains+Mono:ital,wght@0,400..700;1,400&display=swap',
    epubFontsUrl: GF + 'family=Inter:ital,wght@0,400;0,700;1,400&family=Inter+Tight:wght@800;900&family=JetBrains+Mono:wght@400;600',
    uiFont: "'Inter', system-ui, sans-serif", diagramFont: 'Inter',
    tokens: {
      body: "'Inter', system-ui, sans-serif", head: "'Inter Tight', 'Inter', sans-serif", ui: "'Inter', system-ui, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
      scale: '.9273', lh: '1.55', ink: '#141414', 'ink-strong': '#000', 'head-ink': '#0a0a0a', accent: '#c4410a', muted: '#6b6b6b', rule: '#e4e4e7', line: '#141414', big: '#e2540b',
      hw: '800', h3w: '700', htrack: '-.025em', strong: '650', h1s: '2.6em', h2s: '1.6em', h3s: '1.225em', cts: '2.94em', 'cover-s': '3.6em',
      code: '.882em', icode: '.88em', 'code-bg': '#f4f4f5', 'code-bar': '3pt solid #141414',
      'icode-bg': '#f1f1f3', 'icode-ink': '#141414', kw: '#c2410c', ty: '#1d4ed8', st: '#15803d', nu: '#7c3aed', fn: '#000', cm: '#5f5f68',
      tsz: '.9em', 't-top': '1.5pt solid #141414', 't-mid': '.75pt solid #141414', 'th-track': '.06em', 'quote-bar': '3pt solid #e2540b', 'quote-style': 'normal',
      'tip-bg': '#fff4ec', 'tip-bar': '#e2540b', 'tip-ink': '#141414', 'callout-r': '0',
    },
    dark: {
      paper: '#0f0f10', ink: '#ececec', 'ink-strong': '#fff', 'head-ink': '#fff', accent: '#ff8040', 'on-accent': '#0f0f10', muted: '#a1a1aa', rule: '#2a2a2e', line: '#ececec', big: '#ff8040',
      'code-bg': '#18181b', 'code-bar': '3pt solid #ececec', 'icode-bg': '#202024', 'icode-ink': '#f4f4f5',
      kw: '#ff8f57', ty: '#86adff', st: '#72e3a2', nu: '#c8a6ff', fn: '#fff', cm: '#a1a1aa',
      't-top': '1.5pt solid #ececec', 't-mid': '.75pt solid #ececec', 'quote-bar': '3pt solid #ff8040',
      'tip-bg': '#24170f', 'tip-bar': '#ff8040', 'tip-ink': '#ececec', 'mark-bg': '#4a3412', 'mark-ink': '#fff1dc',
    },
    css: String.raw`
.T .chapter-break{border-top:6pt solid var(--t-ink);padding-top:.8em}
.T .cn-line{color:var(--t-ink);font-weight:700;letter-spacing:.24em;font-size:.78em}
.T .cn-num{display:block;font-family:var(--t-head);font-weight:900;font-size:8.5em;line-height:.9;letter-spacing:-.05em;color:var(--t-big);margin:.12em 0 .05em}
.T h3 .sn,.T h4 .sn{display:inline-block;color:var(--t-paper);background:var(--t-ink);font-size:.78em;padding:.12em .38em;border-radius:2px;vertical-align:.08em}
.T th{text-transform:uppercase;font-size:.88em;font-weight:700}
.T .listing-cap{color:var(--t-ink);font-weight:700;text-transform:uppercase;letter-spacing:.08em;font-size:.74em}
.T .listing-cap .file{text-transform:none;letter-spacing:0;font-weight:500;font-size:1.2em}
.T .book-cover{border-top:6pt solid var(--t-ink);justify-content:flex-start;padding-top:1.2em}
`,
    mermaid: {
      look: 'classic',
      themeVariables: { primaryColor: '#ffffff', primaryBorderColor: '#141414', primaryTextColor: '#141414', secondaryColor: '#fff4ec', tertiaryColor: '#ffffff', lineColor: '#e2540b', edgeLabelBackground: '#ffffff' },
    },
    mermaidDark: {
      look: 'classic',
      themeVariables: { darkMode: true, background: '#0f0f10', primaryColor: '#18181b', primaryBorderColor: '#ececec', primaryTextColor: '#f4f4f5', secondaryColor: '#24170f', tertiaryColor: '#0f0f10', lineColor: '#ff8040', textColor: '#ececec', edgeLabelBackground: '#0f0f10' },
    },
  },

  {
    id: 'codex', label: 'Codex', subtitle: 'Scholarly · algorithms',
    fontsUrl: GF + 'family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..700&family=Fira+Code:wght@400..600&family=Fira+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap',
    epubFontsUrl: GF + 'family=Newsreader:ital,wght@0,400;0,600;1,400&family=Fira+Sans:wght@400;600&family=Fira+Code:wght@400;600',
    uiFont: "'Fira Sans', system-ui, sans-serif", diagramFont: 'Newsreader',
    tokens: {
      body: "'Newsreader', Georgia, serif", head: "'Newsreader', Georgia, serif", ui: "'Fira Sans', system-ui, sans-serif",
      mono: "'Fira Code', ui-monospace, monospace", tbl: "'Newsreader', Georgia, serif",
      scale: '1.0182', lh: '1.5', align: 'justify', ink: '#2a211b', 'head-ink': '#5a1a1f', accent: '#7d2530', muted: '#7a6e60', rule: '#e6dccb', line: '#cdbfa6',
      hw: '400', h3w: '600', h1s: '2.5em', h2s: '1.6em', h3s: '1.16em', cts: '2.68em', 'cover-s': '3.4em',
      code: '.82em', icode: '.88em', fsa: 'ex-height .46', 'code-bg': '#f8f3ea',
      'icode-bg': '#f4ecdd', 'icode-ink': '#5a1a1f', kw: '#5a1a1f', ty: '#1f4e5a', st: '#4d6b1f', nu: '#8a5a00', fn: '#2a211b', cm: '#6b5f51', lnc: '#b3a692',
      tsz: '.93em', 't-top': '1pt solid #2a211b', 't-mid': '.5pt solid #2a211b', 'quote-bar': '1pt solid #cdbfa6',
      'cover-align': 'center', 'cover-talign': 'center', 'callout-r': '0', 'callout-bar': '.6pt',
    },
    dark: {
      paper: '#17130f', ink: '#e6dccb', 'head-ink': '#efbcc0', accent: '#e8939c', 'on-accent': '#17130f', muted: '#a69a8c', rule: '#3b3128', line: '#4a3f33',
      'code-bg': '#1f1a15', 'icode-bg': '#2a221b', 'icode-ink': '#f3d6c8',
      kw: '#f2a8b0', ty: '#93cbd8', st: '#bcd58f', nu: '#eac270', fn: '#f5eee2', cm: '#a69a8c', lnc: '#6f6457',
      't-top': '1pt solid #e6dccb', 't-mid': '.5pt solid #e6dccb', 'quote-bar': '1pt solid #4a3f33', 'mark-bg': '#4a3a17', 'mark-ink': '#fff0d1',
    },
    css: String.raw`
.T .chapter-break{text-align:center;margin-bottom:1.8em}
.T .chapter-break::after{content:'\2766';display:block;color:#a67c2e;font-size:1.25em;margin-top:.35em}
.T .cn-line{font-family:var(--t-body);font-weight:400;font-size:1.07em;letter-spacing:.2em;color:var(--t-muted);font-variant:small-caps;text-transform:lowercase}
.T .cn-num{display:none}
.T .cn-roman{display:inline;font-variant:normal;text-transform:uppercase;letter-spacing:.1em}
.T .chapter-title{font-style:italic;margin-top:.2em;font-variation-settings:'opsz' 72}
.T h2{font-style:italic}
.T h3{font-variant:small-caps;text-transform:lowercase;letter-spacing:.04em;font-weight:500}
.T h3 .sn{font-variant:normal;text-transform:none;letter-spacing:0}
.T pre{border-top:.75pt solid var(--t-ink);border-bottom:.75pt solid var(--t-ink);border-radius:0;padding-left:3em;counter-reset:ln}
.T pre .ln{position:relative;counter-increment:ln}
.T pre .ln::before{content:counter(ln);position:absolute;right:100%;width:2em;margin-right:1em;text-align:right;color:var(--t-lnc);font-size:.85em}
.T .listing-cap{font-family:var(--t-body);font-size:.95em;font-style:italic}
.T figcaption{font-family:var(--t-body);font-size:.92em;font-style:italic}
.T th{font-style:italic;font-weight:500}
.T .callout{background:transparent;border:.6pt solid;padding:.75em 1.1em .75em 2.6em}
.T .book-cover::after{content:'\2766';display:block;color:#a67c2e;font-size:1.6em;margin-top:.6em}
.T .book-cover-title{font-style:italic}
`,
    mermaid: {
      look: 'classic',
      themeVariables: { fontSize: '15px', primaryColor: '#f8f3ea', primaryBorderColor: '#5a1a1f', primaryTextColor: '#2a211b', secondaryColor: '#f1e7d6', tertiaryColor: '#ffffff', lineColor: '#7a6e60', edgeLabelBackground: '#ffffff' },
    },
    mermaidDark: {
      look: 'classic',
      themeVariables: { fontSize: '15px', darkMode: true, background: '#17130f', primaryColor: '#241e18', primaryBorderColor: '#efbcc0', primaryTextColor: '#f3ebde', secondaryColor: '#2a221b', tertiaryColor: '#17130f', lineColor: '#a69a8c', textColor: '#e6dccb', edgeLabelBackground: '#17130f' },
    },
  },

  {
    id: 'clarity', label: 'Clarity', subtitle: 'Hyperlegible · learners',
    fontsUrl: GF + 'family=Atkinson+Hyperlegible+Next:ital,wght@0,400..800;1,400..800&family=Atkinson+Hyperlegible+Mono:ital,wght@0,400..700;1,400&display=swap',
    epubFontsUrl: GF + 'family=Atkinson+Hyperlegible+Next:ital,wght@0,400;0,700;0,800;1,400&family=Atkinson+Hyperlegible+Mono:wght@400;700',
    uiFont: "'Atkinson Hyperlegible Next', system-ui, sans-serif", diagramFont: 'Atkinson Hyperlegible Next',
    tokens: {
      body: "'Atkinson Hyperlegible Next', system-ui, sans-serif", head: "'Atkinson Hyperlegible Next', system-ui, sans-serif", ui: "'Atkinson Hyperlegible Next', system-ui, sans-serif",
      mono: "'Atkinson Hyperlegible Mono', ui-monospace, monospace",
      scale: '1', lh: '1.55', ink: '#0d1b1e', 'head-ink': '#0b4f4a', accent: '#0f766e', muted: '#56646a', rule: '#d6e6e3', line: '#cfe3e0',
      hw: '800', h3w: '700', h1s: '2.4em', h2s: '1.6em', h3s: '1.18em', cts: '2.36em',
      code: '.864em', icode: '.92em', 'code-bg': '#f1f7f6', 'code-border': '.75pt solid #cfe3e0', 'code-r': '5px',
      'icode-bg': '#e8f3f1', 'icode-ink': '#0b4f4a', kw: '#0b4f4a', ty: '#8a4300', st: '#1b5e20', nu: '#9d174d', fn: '#0d1b1e', cm: '#56646a', kww: '700', fnw: '600',
      tsz: '.873em', 't-top': '0 solid transparent', 't-mid': '1pt solid #0b4f4a', 't-row': '0 solid transparent', zebra: '#f6faf9',
      'quote-bar': '3pt solid #0f766e', 'quote-style': 'normal', 'callout-r': '8px', 'callout-bar': '1pt',
      'tip-bg': '#fff8e6', 'tip-bar': '#e0b34a', 'tip-ink': '#3d2c00',
    },
    dark: {
      paper: '#0e1a1b', ink: '#e3efed', 'head-ink': '#86e3d6', accent: '#4fd1c1', 'on-accent': '#0e1a1b', muted: '#a2b5b4', rule: '#21393a', line: '#24403f',
      'code-bg': '#132425', 'code-border': '.75pt solid #24403f', 'icode-bg': '#173032', 'icode-ink': '#bdf2ea',
      kw: '#74e4d5', ty: '#ffbb78', st: '#a0e6a4', nu: '#ff9fc7', fn: '#f4fbfa', cm: '#a2b5b4',
      't-mid': '1pt solid #86e3d6', zebra: '#122223', 'quote-bar': '3pt solid #4fd1c1',
      'tip-bg': '#2a2414', 'tip-bar': '#5c4c1f', 'tip-ink': '#f5e3b8', 'mark-bg': '#4a3f17', 'mark-ink': '#fff3c4',
    },
    css: String.raw`
.T .cn-line{display:inline-block;background:var(--t-accent);color:var(--t-on-accent);border-radius:999px;padding:.3em .9em;font-weight:700;letter-spacing:.12em}
.T .chapter-title{margin-top:.35em}
.T .callout{border:1pt solid;border-radius:8px}
.T .c-tip::before{content:'\1F4A1'}
.T .book-cover-rule{border-top-width:4pt;border-radius:2pt}
`,
    mermaid: {
      look: 'classic',
      themeVariables: { primaryColor: '#e8f3f1', primaryBorderColor: '#0b4f4a', primaryTextColor: '#0d1b1e', secondaryColor: '#fff8e6', tertiaryColor: '#ffffff', lineColor: '#0f766e', edgeLabelBackground: '#ffffff' },
    },
    mermaidDark: {
      look: 'classic',
      themeVariables: { darkMode: true, background: '#0e1a1b', primaryColor: '#173032', primaryBorderColor: '#86e3d6', primaryTextColor: '#f4fbfa', secondaryColor: '#2a2414', tertiaryColor: '#0e1a1b', lineColor: '#4fd1c1', textColor: '#e3efed', edgeLabelBackground: '#0e1a1b' },
    },
  },
];

export const DEFAULT_THEME: ThemeId = 'blueprint';

const BY_ID = new Map(THEMES.map((t) => [t.id, t]));

export function getTheme(id: string): ThemeDef {
  return BY_ID.get(id as ThemeId) ?? BY_ID.get(DEFAULT_THEME)!;
}

export function isThemeId(id: string): id is ThemeId {
  return BY_ID.has(id as ThemeId);
}

function tokensFor(t: ThemeDef, dark: boolean): Tokens {
  return dark
    ? { ...DEFAULTS, ...CALLOUTS_LIGHT, ...t.tokens, ...CALLOUTS_DARK, ...t.dark }
    : { ...DEFAULTS, ...CALLOUTS_LIGHT, ...t.tokens };
}

// ── CSS emitters ────────────────────────────────────────────────
/** Preview / print / HTML export CSS for every theme (injected once via chrome.ts). */
export function bookCss(): string {
  const base = BASE.replace(/\.B(?=[\s{,:.[>])/g, '.book-page');
  const themes = THEMES.map((t) => {
    const scope = `.book-page.theme-${t.id}`;
    const vars = Object.entries(tokensFor(t, false)).map(([k, v]) => `--t-${k}:${v}`).join(';');
    return `${scope}{${vars}}\n${t.css.replace(/\.T(?=[\s{,:.[>])/g, scope)}`;
  }).join('\n');
  return base + themes;
}

/** Stand-alone EPUB stylesheet: no custom properties, no scoping. */
export function epubCss(id: string, dark: boolean): string {
  const t = getTheme(id);
  const tokens = tokensFor(t, dark);
  const shell = `
html,body{background:${tokens.paper};color:${tokens.ink}}
body{margin:0;padding:0 .3em;font-size:1em}
`;
  // Each chapter's content sits in <div class="bk"> (see export.ts), and the
  // theme is scoped to it, so a reader that overrides the <body> font keeps
  // the theme's text face.
  const tail = `
.bk h3 .sn,.bk h4 .sn{position:static;margin-right:.4em}
.bk .book-cover{padding:3em 0 2.5em}
.bk .callout{break-inside:auto}
.bk .c-sidebar{float:none;width:auto;margin:1em 0}
.bk .two-col{column-count:1}
.bk .diagram img{width:auto;height:auto;max-width:100%}
.bk .mermaid-src{white-space:pre-wrap;font-family:${tokens.mono};font-size:.8em;color:${tokens.muted}}
`;
  let css = shell + (BASE + t.css).replace(/\.[BT](?=[\s{,:.[>])/g, '.bk') + tail;
  for (let i = 0; i < 6 && css.includes('var(--t-'); i++) {
    css = css.replace(/var\(--t-([a-z0-9-]+)\)/g, (_m, k: string) => tokens[k] ?? 'initial');
  }
  return css;
}

/** Mermaid initialize() config for a theme (light for pages, dark for the EPUB dark edition). */
export function mermaidConfig(id: string, dark = false): MermaidConfig {
  const t = getTheme(id);
  const src = dark ? t.mermaidDark : t.mermaid;
  const tv = (src.themeVariables ?? {}) as Record<string, unknown>;
  const fontSize = (tv.fontSize as string | undefined) ?? '14px';
  return {
    startOnLoad: false,
    securityLevel: 'loose',
    theme: 'base',
    // SVG text labels (not HTML), so diagrams rasterise cleanly for EPUB and print sharply.
    htmlLabels: false,
    fontFamily: `"${t.diagramFont}", system-ui, sans-serif`,
    flowchart: { htmlLabels: false, useMaxWidth: true, padding: 10, nodeSpacing: 30, rankSpacing: 42 },
    sequence: { useMaxWidth: true, mirrorActors: false },
    ...src,
    themeVariables: { fontFamily: `"${t.diagramFont}", system-ui, sans-serif`, fontSize, ...tv },
  };
}

// ── Font loading ─────────────────────────────────────────────────
const fontLoads = new Map<ThemeId, Promise<void>>();

/**
 * Attach the theme's Google Fonts stylesheet (once) and resolve when the faces
 * the page and its diagrams need are ready — Mermaid measures label text, so it
 * must not run before its font has loaded. Never rejects; gives up after 5 s.
 */
export function ensureThemeFonts(id: string): Promise<void> {
  const t = getTheme(id);
  const cached = fontLoads.get(t.id);
  if (cached) return cached;
  const p = new Promise<void>((resolve) => {
    const linkId = `bc-font-${t.id}`;
    let link = document.getElementById(linkId) as HTMLLinkElement | null;
    const ready = (): void => {
      const fams = [t.diagramFont, firstFamily(t.tokens.body), firstFamily(t.tokens.mono), firstFamily(t.tokens.head)];
      void Promise.all([...new Set(fams)].map((f) => document.fonts.load(`16px "${f}"`).catch(() => null)))
        .then(() => resolve());
    };
    if (link?.dataset.loaded) { ready(); return; }
    if (!link) {
      link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = t.fontsUrl;
      document.head.appendChild(link);
    }
    const l = link;
    const done = (): void => { l.dataset.loaded = '1'; ready(); };
    if (l.sheet) { done(); return; }
    l.addEventListener('load', done, { once: true });
    l.addEventListener('error', () => resolve(), { once: true });
    setTimeout(resolve, 5000);
  });
  fontLoads.set(t.id, p);
  return p;
}

function firstFamily(stack: string | undefined): string {
  return (stack ?? '').split(',')[0]!.trim().replace(/^['"]|['"]$/g, '');
}

const embedded = new Map<string, Promise<string>>();

/**
 * @font-face rules with the diagram font inlined as data: URLs (latin subset),
 * so a diagram SVG drawn into a canvas for EPUB keeps its typeface. Returns ''
 * when the font cannot be fetched; the image then falls back to system-ui.
 */
export function embeddedDiagramFontCss(id: string): Promise<string> {
  const t = getTheme(id);
  const key = t.diagramFont;
  const hit = embedded.get(key);
  if (hit) return hit;
  const p = (async () => {
    try {
      const css = await (await fetch(t.fontsUrl)).text();
      const parts = css.split('@font-face');
      const mine = parts.slice(1).map((b, i) => ({ b, subset: parts[i]! })).filter((x) => x.b.includes(`'${key}'`));
      const latin = mine.filter((x) => /\/\*\s*latin\s*\*\//.test(x.subset));
      const blocks = (latin.length ? latin : mine).map((x) => x.b);
      const faces = await Promise.all(blocks.map(async (b) => {
        const url = b.match(/url\((https:[^)]+)\)/)?.[1];
        if (!url) return '';
        const buf = await (await fetch(url)).arrayBuffer();
        const b64 = arrayBufferToBase64(buf);
        const body = b.slice(b.indexOf('{') + 1, b.lastIndexOf('}'))
          .replace(/src:[^;]+;/, `src:url(data:font/woff2;base64,${b64}) format('woff2');`)
          .replace(/unicode-range:[^;]+;/, '');
        return `@font-face{${body}}`;
      }));
      return faces.join('\n');
    } catch {
      return '';
    }
  })();
  embedded.set(key, p);
  return p;
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
