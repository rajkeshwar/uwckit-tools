// ════════════════════════════════════════════════════════════════
//  BookCraft chrome CSS — injected once at startup (see main.ts).
//  @uwckit/components is the design source of truth; this stylesheet
//  provides the app-frame layout, the page frame, the question-paper
//  blocks and a few uwc-* token overrides. The six book themes come
//  from themes.ts (bookCss) and are appended at the end.
// ════════════════════════════════════════════════════════════════
import { bookCss } from './themes.js';

export const chromeCss = String.raw`
/* ═══════════════ ROOT — Lumen tokens come from @uwckit/components ═══════════════ */
*,*::before,*::after{box-sizing:border-box}
:root{
  /* Compat aliases: dialogs / mode styles below were written against these names. */
  --bg:var(--uwc-surface-sunken);--surface:var(--uwc-surface);--surface2:var(--uwc-surface-sunken);--border:var(--uwc-border);
  --text:var(--uwc-text);--muted:var(--uwc-text-muted);--dim:var(--uwc-border-control);
  --gold:var(--uwc-color-primary);--gold2:var(--uwc-color-primary);
  --green:var(--uwc-color-success);--red:var(--uwc-color-danger);--amber:var(--uwc-color-warning);--blue:var(--uwc-color-info);--purple:var(--uwc-color-help);
  --popup:var(--uwc-surface);--popup-border:var(--uwc-border);
  --code-bg:#f2f2f2;--code-fg:#1a1a1a;
}
html,body{margin:0;background:var(--uwc-surface-sunken);color:var(--uwc-text);font-family:var(--uwc-font-family)}
bc-app,bc-toolbar,bc-dialogs{display:contents}
.hide-sm{}
.doc-title{display:flex;align-items:center;gap:.5rem;white-space:nowrap}
.doc-title strong{font:700 .95rem var(--uwc-font-display)}
.grp-inline{display:flex;align-items:center;gap:.15rem;flex-wrap:nowrap;white-space:nowrap}
.fmt-sep{width:1px;height:1.2rem;background:var(--uwc-border);margin:0 .35rem}

/* ═══════════════ WORKSPACE ═══════════════ */
#inspector-panel{display:flex;flex-direction:column;min-height:0;overflow:auto;background:var(--uwc-surface);border-left:1px solid var(--uwc-border);text-align:left}
.pv-head{display:flex;align-items:center;gap:.6rem;padding:.55rem 1rem;flex-shrink:0;background:var(--uwc-surface-sunken)}
.pv-head .pv-mode{margin-left:auto}
bc-inspector{display:block;padding:1rem}
.insp-note{margin:.75rem 0 0;font-size:.78rem;line-height:1.45;color:var(--uwc-text-muted)}
.insp-row{display:flex;align-items:center;justify-content:space-between;gap:.75rem}
.insp-row-label{font-size:.82rem;color:var(--uwc-text-secondary,var(--uwc-text))}
.insp-body{padding-top:.5rem}
#workspace{flex:1;min-height:0;position:relative}
#main{height:100%;--uwc-splitter-border:none;--uwc-splitter-radius:0}
#editor-panel{display:flex;flex-direction:column;min-height:0;background:var(--uwc-surface)}
#preview-panel{display:flex;flex-direction:column;min-height:0;overflow:hidden;background:var(--uwc-surface-sunken)}
.fmt-bar{--uwc-toolbar-radius:0;--uwc-toolbar-border:0;--uwc-toolbar-shadow:none;--uwc-toolbar-min-height:2.6rem;--uwc-toolbar-padding:.25rem .6rem;border-bottom:1px solid var(--uwc-border);flex-shrink:0;overflow-x:auto}
.panel-bar{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.4rem .85rem;background:var(--uwc-surface);border-bottom:1px solid var(--uwc-border);flex-shrink:0}
.panel-label{display:flex;align-items:center;gap:.4rem;font:700 .68rem var(--uwc-font-family);letter-spacing:.1em;text-transform:uppercase;color:var(--uwc-text-muted)}
.panel-badges{display:flex;align-items:center;gap:.4rem}
#editor{flex:1;background:var(--uwc-surface);color:var(--uwc-text);border:none;outline:none;resize:none;padding:1.1rem 1.25rem;font-family:var(--uwc-font-mono);font-size:.82rem;line-height:1.75;tab-size:2;overflow-y:auto}
#editor:focus-visible{box-shadow:inset 0 0 0 2px var(--uwc-primary-line)}
#preview-scroll{flex:1;overflow-y:auto;background:var(--uwc-surface-sunken);padding:1.25rem 1.1rem 2rem;display:flex;flex-direction:column;gap:1.25rem}
html[data-uwc-color-scheme="dark"] #preview-scroll{background:#2a2f4a}

/* ═══════════════ BOOK PAGES ═══════════════ */
/* Pages always render at true paper width, so text and code wrap exactly as they will in
   print; the controller zooms them (--pz on #preview-scroll) to fit the preview column.
   Book typography lives in themes.ts and is appended below (bookCss). Paper is always white. */
.book-page{flex:none;width:var(--pw,794px);max-width:none;margin:0 auto;background:#fff;box-shadow:0 2px 20px rgba(0,0,0,.35);border-radius:2px;position:relative;zoom:var(--pz,1);font-size:calc(var(--bf,11pt) * var(--t-scale,1))}
.book-page:last-child{margin-bottom:0}
.page-inner{padding:calc(var(--bm,3cm) * .75) var(--bm,3cm) calc(var(--bm,3cm) * .8 + 26px);position:relative;z-index:1}
/* Code, diagrams and tables run a quarter of the margin wider than the text on each side. */
.book-page > .page-inner > pre,.book-page > .page-inner > .listing,.book-page > .page-inner > .mermaid{margin-left:calc(-1 * var(--bleed,0px));margin-right:calc(-1 * var(--bleed,0px))}
.book-page > .page-inner > table{width:calc(100% + 2 * var(--bleed,0px));margin-left:calc(-1 * var(--bleed,0px))}
.page-footer{position:absolute;bottom:calc(var(--bm,3cm) * .3);left:0;right:0;text-align:center;font:400 8.5pt var(--t-ui,system-ui);color:var(--t-muted,#888);z-index:2}
.page-header-img{position:absolute;top:0;left:0;right:0;z-index:3;pointer-events:none}
.page-header-img img{width:100%;display:block;max-height:70px;object-fit:cover}
.has-header .page-inner{padding-top:calc(var(--bm,3cm) * .75 + 75px)}
.watermark-layer{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:0;pointer-events:none;overflow:hidden;opacity:var(--wm-op,0.12)}
.watermark-layer img{max-width:65%;max-height:65%;opacity:.12;object-fit:contain}
.wm-rotate img{transform:rotate(-45deg)}
.book-page.paged{aspect-ratio:auto;min-height:calc(var(--pw,794px) * var(--ph,1.414))}
.running-head{position:absolute;top:calc(var(--bm,3cm) * .33);left:var(--bm,3cm);right:var(--bm,3cm);z-index:2;padding-bottom:3px;border-bottom:.5pt solid var(--t-rule,#ddd);font:500 7.5pt var(--t-ui,system-ui);letter-spacing:.09em;text-transform:uppercase;color:var(--t-muted,#888);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.watermark-layer.wm-text{opacity:.07}
.watermark-layer.wm-text span{font:800 clamp(2rem,8vw,4.5rem)/1 var(--t-head,Georgia),serif;letter-spacing:.08em;color:#1a1d2e;transform:rotate(-32deg)}
.page-break-visual{border-top:1.5px dashed #c5c9d3;text-align:center;color:#9aa0ad;font:10.5px var(--uwc-font-family,system-ui);margin:1.8em calc(-1 * var(--bm,3cm));position:relative;height:0}
.page-break-visual::after{content:'Page break';background:#fff;padding:0 8px;position:relative;top:-8px;display:inline-block}

/* ═══════════════ DIALOG CONTENT ═══════════════ */
.upload-zone{border:2px dashed var(--popup-border);border-radius:8px;padding:28px 18px;text-align:center;cursor:pointer;transition:all .15s;position:relative;background:transparent}
.upload-zone input[type=file]{position:absolute;inset:0;opacity:0;cursor:pointer}
.upload-zone:hover,.upload-zone.dragover{border-color:var(--gold);background:rgba(201,168,76,.06)}
.upload-ico{font-size:32px;margin-bottom:7px}
.upload-zone p{font-size:12px;color:var(--muted)}
.img-preview-wrap{display:flex;gap:12px;align-items:flex-start}
.img-preview-wrap img{width:90px;height:70px;object-fit:cover;border-radius:5px;border:1px solid var(--border);flex-shrink:0}
.img-meta{flex:1;font-size:11px;color:var(--muted);line-height:1.7}

/* ═══════════════ PRINT-TIP CONTENT ═══════════════ */
.print-tip-steps{list-style:none;margin-bottom:20px}
.print-tip-steps li{font-size:12px;color:var(--muted);padding:6px 0;border-bottom:1px solid var(--border);display:flex;align-items:flex-start;gap:10px;line-height:1.55}
.print-tip-steps li:last-child{border-bottom:none}
.print-tip-steps .snum{background:var(--gold);color:#1a0f00;border-radius:50%;width:18px;height:18px;display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:700;flex-shrink:0;margin-top:1px}
.print-tip-steps code{background:var(--surface2);border-radius:4px;padding:1px 6px;color:var(--gold);font-family:var(--uwc-font-mono);font-size:10.5px}
.print-tip-actions{display:flex;gap:9px;justify-content:flex-end}

/* ═══════════════ STATUS BAR ═══════════════ */
#statusbar{display:flex;align-items:center;gap:1.25rem}
.status-dot{width:6px;height:6px;border-radius:50%;background:var(--uwc-color-success);flex-shrink:0}
#status-msg{transition:color .25s;color:var(--uwc-text-muted)}
#status-msg.ok{color:var(--uwc-color-success)}
#status-msg.err{color:var(--uwc-color-danger)}

/* ═══════════════ AI GUIDE MODAL ═══════════════ */
.ai-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,#0f0c29 0%,#1a0e3a 40%,#0d1b3e 100%);padding:32px 28px 28px;text-align:center;margin-bottom:1rem}
.ai-hero-glow{position:absolute;top:-60px;left:50%;transform:translateX(-50%);width:340px;height:200px;background:radial-gradient(ellipse,rgba(168,85,247,.35) 0%,transparent 70%);pointer-events:none}
.ai-hero-title{font-family:var(--uwc-font-display);font-size:22px;font-weight:400;color:#f0e8ff;margin-bottom:8px;line-height:1.25}
.ai-hero-sub{font-size:12.5px;color:rgba(224,214,255,.7);max-width:450px;margin:0 auto;line-height:1.65}
.ai-hero-hint{font-size:10.5px;color:rgba(200,180,255,.45);letter-spacing:.03em}
.ai-steps-title{font-size:10.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin-bottom:14px}
.ai-tags-title{font-size:10.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin-bottom:12px}
html[data-uwc-color-scheme="light"] .ai-hero{background:linear-gradient(135deg,#1e1245 0%,#2e1f6e 40%,#1a2a6e 100%)}

/* ═══════════════ PHONES: one pane at a time, sheets for the rest ═══════════════ */
/* Panes are picked from the frame's bottom dock; Design and Export are uwc-drawer sheets. */
#design-sheet,#export-sheet{--uwc-drawer-content-padding:.75rem 1rem calc(1rem + env(safe-area-inset-bottom,0px))}
#design-sheet bc-inspector{display:block;padding:0}
#design-sheet bc-inspector uwc-tabs{--uwc-tabs-panel-padding:.75rem 0 0}
@media (max-width:768px){
  .hide-sm,#doc-mode-select{display:none!important}
  /* No splitter on phones: hide its gutters and give the active pane the whole workspace. */
  #main{--uwc-splitter-border:none;--uwc-splitter-radius:0}
  #main > .uwc-splitter__gutter{display:none!important}
  #main uwc-splitter-panel{display:none!important}
  bc-app.mv-editor #editor-panel,
  bc-app.mv-preview #preview-panel{display:flex!important;flex:1 1 100%!important;width:100%!important;max-width:none!important;min-width:0}
  #editor{font-size:.95rem;padding:.9rem 1rem;line-height:1.6}
  .fmt-bar{--uwc-toolbar-padding:.25rem .5rem}
  .pv-head{padding:.5rem .75rem}
  .pv-head .panel-label{display:none}
  #preview-scroll{padding:.75rem .5rem 1.5rem}
  #app-toast::part(container){bottom:calc(5rem + env(safe-area-inset-bottom,0px))}
}

/* ═══════════════ PRINT ═══════════════ */
@media print{
  html,body{background:#fff}
  .fmt-bar,.panel-bar,uwc-toast,[slot^="header"],[slot^="status"]{display:none!important}
  #workspace,#main,#preview-panel{position:static!important;display:block!important;height:auto!important;overflow:visible!important}
  #editor-panel,#inspector-panel{display:none!important}
  #preview-panel{width:100%}
  #preview-scroll{background:#fff!important;padding:0;overflow:visible}
  .book-page{box-shadow:none;border-radius:0;margin:0;width:auto;zoom:1;break-after:page}
  .book-page:last-child{break-after:avoid}
}

/* ═══════════════ UWC COMPONENT TOKENS ═══════════════ */
uwc-toast{z-index:9999}

/* ═══════════════ NOTES MODE (compact) ═══════════════ */
#preview-scroll:has(.notes-page){background:#9aa0ab}
html[data-uwc-color-scheme="light"] #preview-scroll:has(.notes-page){background:#c9cdd6}
.book-page.notes-page.notes-page{--t-lh:1.42;--t-pgap:.45em}
.notes-page .page-inner{padding:calc(var(--bm,3cm) * .55) calc(var(--bm,3cm) * .6)}
.book-page.notes-page h1{margin:0 0 .35em;font-size:1.7em}
.book-page.notes-page h2{margin:.9em 0 .3em}
.book-page.notes-page h3{margin:.7em 0 .25em}
.book-page.notes-page p{margin:0 0 .5em}
.book-page.notes-page ul,.book-page.notes-page ol{margin:.3em 0 .55em}
.book-page.notes-page li{margin:.12em 0}
.book-page.notes-page .callout{margin:.7em 0}
.book-page.notes-page blockquote{margin:.7em 0}
.book-page.notes-page table{margin-top:.6em;margin-bottom:.6em}
.book-page.notes-page pre{margin-top:.55em;margin-bottom:.55em}

/* ═══════════════ QUESTION MODE ═══════════════ */
#preview-scroll:has(.question-page){background:#9aa0ab}
html[data-uwc-color-scheme="light"] #preview-scroll:has(.question-page){background:#c9cdd6}
.book-page.question-page .page-inner{padding:calc(var(--bm,3cm) * .6) calc(var(--bm,3cm) * .65)}
.book-page.question-page.question-page{--t-lh:1.65}
.book-page.question-page > .page-inner > ol,
.book-page.question-page > .page-inner > p{margin:0 0 .7em}

/* Paper / exam header */
.paper-header{text-align:center;border-bottom:2px solid #222;padding-bottom:12px;margin-bottom:18px}
.paper-school{font-family:var(--t-head);font-weight:var(--t-hw);font-size:1.5em;color:var(--t-head-ink);margin-bottom:2px}
.paper-title{font-family:var(--t-head);font-weight:700;font-size:1.3em;color:var(--t-ink);letter-spacing:.02em}
.paper-subtitle{font-size:.95em;color:#444;margin-top:2px}
.paper-meta{display:flex;justify-content:center;gap:2.2em;margin-top:8px;font-size:.85em;color:#333}
/* Fields row: Name takes 50%, Class + Date share the other 50%. */
.paper-fields{display:flex;gap:1.6em;margin-top:14px;font-size:.85em;color:#222;text-align:left;align-items:baseline}
.paper-fields .pf-name{flex:0 0 50%;display:flex;align-items:baseline;gap:6px;min-width:0}
.paper-fields .pf-group{flex:1;display:flex;gap:1.6em;min-width:0}
.paper-fields .pf-item{flex:1;display:flex;align-items:baseline;gap:6px;min-width:0}
.paper-fields .fill{flex:1;min-width:3em;border-bottom:1px solid #444;height:1.05em}
@media (max-width:560px){.paper-fields{flex-wrap:wrap}.paper-fields .pf-name{flex-basis:100%}}

/* Result footer — remarks + guardian's signature on one row */
.paper-result{margin-top:2em;border-top:2px solid #222;padding-top:14px;font-size:.9em;color:#222}
.paper-result .pr-row{display:flex;align-items:baseline;gap:2.5em}
.paper-result .pr-field{flex:1;display:flex;align-items:baseline;gap:8px;min-width:0}
.paper-result .pr-label{font-weight:700;white-space:nowrap}
.paper-result .fill{flex:1;border-bottom:1px solid #444;height:1.1em}

/* Section header */
.paper-section{background:var(--t-code-bg);color:var(--t-head-ink);border-left:3pt solid var(--t-accent);font-family:var(--t-ui);font-weight:700;font-size:.9em;padding:6px 12px;margin:1.4em 0 .9em;letter-spacing:.02em;break-after:avoid}

/* Inline fill-in blank */
.inline-blank{display:inline-block;border-bottom:1.5px solid #555;height:1.05em;vertical-align:bottom;margin:0 2px}

/* Ruled answer space */
.answer-lines{margin:.5em 0 1.1em}
.answer-line{height:1.9em;border-bottom:1px solid #b9c0cc}

/* Match the following */
.match-block{display:flex;gap:2.5em;margin:.8em 0 1.2em;justify-content:space-between}
.match-col{flex:1;display:flex;flex-direction:column;gap:.7em}
.match-item{display:flex;align-items:center;gap:8px;font-size:.95em}
.match-left .match-item{justify-content:flex-start}
.match-right .match-item{justify-content:flex-start}
.match-item .m-key{font-weight:700;min-width:1.4em;color:var(--t-head-ink)}
.match-item .m-text{flex:1}
.match-item .m-dot{width:9px;height:9px;border:1.5px solid var(--t-head-ink);border-radius:50%;flex-shrink:0}
.match-left .match-item .m-dot{margin-left:auto}

/* Vertical math sum */
.math-sum{display:inline-flex;margin:.4em 0}
.ms-stack{display:inline-block;font-family:var(--t-mono);font-size:1.15em}
.ms-row{display:flex;justify-content:flex-end;align-items:center;gap:.5em;letter-spacing:.18em}
.ms-row .ms-op{min-width:1em;text-align:left;font-weight:700}
.ms-row .ms-num{text-align:right}
.ms-bar{border-top:1px solid #222;margin-top:6px}
.ms-ans{height:1.5em;border-bottom:1px solid #222;margin-top:8px}

/* Row of independent sum problems (roomy, like a workbook) */
.math-sums{display:flex;flex-wrap:wrap;gap:2.2em 3.4em;margin:1em 0 1.6em}
.ms-cell{display:flex;flex-direction:column;align-items:center;gap:8px}
.ms-cell .ms-label{font-size:.85em;font-weight:700;color:var(--t-head-ink);align-self:flex-start}
.ms-cell .math-sum{margin:0}

/* Multiple choice — options laid out in a single wrapping row */
.mcq{margin:.5em 0 1.1em}
.mcq-q{font-weight:600;margin-bottom:.45em}
.mcq-opts{display:flex;flex-wrap:wrap;gap:.5em 1.8em;padding-left:.4em}
.mcq-opt{display:flex;align-items:center;gap:7px;font-size:.95em}
.mcq-opt .mcq-box{width:15px;height:15px;border:1.5px solid #555;border-radius:3px;flex-shrink:0}
.mcq-opt .mcq-let{font-weight:700;color:var(--t-head-ink)}

/* Geometric shapes to name */
.shapes-row{display:flex;flex-wrap:wrap;gap:1.6em 2.2em;margin:.9em 0 1.2em;justify-content:flex-start}
.shape-cell{display:flex;flex-direction:column;align-items:center;gap:8px}
.shape-svg{color:var(--t-head-ink);display:block}
.shape-blank{width:90px;height:0;border-bottom:1px solid #888}

/* Addition pyramid — each cell is the sum of the two below it.
   inline-flex so several pyramids flow into a wrapping grid. */
.add-pyramid{position:relative;display:inline-flex;flex-direction:column;align-items:center;
  padding:18px 18px 14px;margin:.4em 1.4em 1.1em 0;vertical-align:top}
.add-pyramid .pyr-row{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:5px;margin:2px 0}
.add-pyramid .pyr-cell{min-width:30px;height:30px;display:flex;align-items:center;justify-content:center;
  background:#fff;border:1.6px solid #4a4a4a;border-radius:6px;padding:0 6px;
  font-family:var(--t-mono);font-weight:700;font-size:.95em;color:#1a1a1a;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.add-pyramid .pyr-cell.blank{background:#fff}
.add-pyramid .pyr-op{position:relative;z-index:1;color:#e02424;font-weight:700;font-size:.85em}
.add-pyramid .pyr-arrows{position:relative;z-index:1;display:flex;justify-content:center;gap:16px;
  color:#5a6472;font-size:.82em;line-height:1;margin:1px 0}
.add-pyramid .pyr-arr{display:inline-flex;gap:18px}
` + bookCss();
