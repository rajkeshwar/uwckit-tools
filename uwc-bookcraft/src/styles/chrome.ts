// ════════════════════════════════════════════════════════════════
//  BookCraft chrome CSS — injected once at startup (see main.ts).
//  @uwckit/components is the design source of truth; this stylesheet
//  provides the app-frame layout, the four book/paper themes, and a
//  few minimal uwc-* token overrides to fit the dark workspace chrome.
//  Ported verbatim from the original BookCraft single-file app.
// ════════════════════════════════════════════════════════════════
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
.book-page{flex:none;width:100%;max-width:var(--pw,800px);margin:0 auto;background:#fff;box-shadow:0 2px 20px rgba(0,0,0,.35);border-radius:2px;position:relative}
.book-page:last-child{margin-bottom:0}
.page-inner{padding:var(--bm,2.4cm);padding-bottom:calc(var(--bm,2.4cm) + 26px);position:relative;z-index:1}
.page-footer{position:absolute;bottom:8px;left:0;right:0;text-align:center;font-size:9.5px;color:#aaa;font-family:'Sora',sans-serif;z-index:2}
.page-header-img{position:absolute;top:0;left:0;right:0;z-index:3;pointer-events:none}
.page-header-img img{width:100%;display:block;max-height:70px;object-fit:cover}
.has-header .page-inner{padding-top:calc(var(--bm,2.4cm) + 75px)}
.watermark-layer{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:0;pointer-events:none;overflow:hidden;opacity:var(--wm-op,0.12)}
.watermark-layer img{max-width:65%;max-height:65%;opacity:.12;object-fit:contain}
.wm-rotate img{transform:rotate(-45deg)}
/* Paged sheets render at true paper width (so text wraps as in print) and are scaled to fit
   the column with zoom; they are at least one sheet tall and grow for oversized blocks. */
.book-page.paged{aspect-ratio:auto;width:var(--pw,800px);max-width:none;min-height:calc(var(--pw,800px) * var(--ph,1.414));zoom:var(--pz,1)}
#preview-scroll.measuring .book-page.paged{zoom:1}
.running-head{position:absolute;top:calc(var(--bm,2.4cm) * .45);left:var(--bm,2.4cm);right:var(--bm,2.4cm);z-index:2;padding-bottom:3px;border-bottom:1px solid rgba(0,0,0,.12);font:600 8.5px 'Sora',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8a8fa8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.watermark-layer.wm-text{opacity:.07}
.watermark-layer.wm-text span{font:800 clamp(2rem,8vw,4.5rem)/1 'DM Serif Display',Georgia,serif;letter-spacing:.08em;color:#1a1d2e;transform:rotate(-32deg)}

/* ═══════════════ THEME: CLASSIC ═══════════════ */
.theme-classic{font-family:'Crimson Pro',Georgia,serif;font-size:var(--bf,11.5pt);line-height:1.85;color:#1a1a1a}
.theme-classic h1{font-family:'DM Serif Display',serif;font-size:2.2em;font-weight:400;color:#1a2744;line-height:1.2;margin:0 0 .5em;padding-bottom:.35em;border-bottom:2px solid var(--gold2)}
.theme-classic h2{font-family:'DM Serif Display',serif;font-size:1.6em;font-weight:400;color:#1a2744;margin:1.6em 0 .5em;padding-bottom:.2em;border-bottom:1px solid #d4b896}
.theme-classic h3{font-family:'Crimson Pro',serif;font-size:1.25em;font-weight:600;color:#3a3a3a;margin:1.3em 0 .4em}
.theme-classic h4{font-family:'Crimson Pro',serif;font-size:1.08em;font-weight:600;color:#555;margin:1em 0 .3em;font-style:italic}
.theme-classic p{margin:0 0 .9em;text-align:justify;hyphens:auto}
.theme-classic a{color:#8b0000;text-decoration:underline;text-underline-offset:2px}
.theme-classic strong{font-weight:700;color:#111}
.theme-classic blockquote{margin:1.2em 0;padding:.6em 1.2em;border-left:3px solid var(--gold2);background:#faf8f3;font-style:italic;color:#4a4a4a}
.theme-classic blockquote p{margin:0;text-align:left}
.theme-classic ul,.theme-classic ol{margin:.6em 0 .9em 1.5em}
.theme-classic li{margin:.2em 0}
.theme-classic hr{border:none;border-top:1px solid #d4b896;margin:1.8em auto;width:60%}
.theme-classic table{width:100%;border-collapse:collapse;margin:1em 0 1.2em;font-size:.9em}
.theme-classic thead th{background:#1a2744;color:#fff;padding:8px 12px;text-align:left;font-weight:600;font-size:.85em}
.theme-classic tbody tr{border-bottom:1px solid #e8e0d4}
.theme-classic tbody tr:nth-child(even){background:#faf8f3}
.theme-classic tbody td{padding:7px 12px}
.theme-classic mark{background:#fff3b0;color:#1a1a1a;padding:0 2px;border-radius:2px}
kbd{background:#f1f1f1;border:1px solid #ccc;border-bottom:2px solid #aaa;border-radius:3px;padding:1px 5px;font-family:'JetBrains Mono',monospace;font-size:.82em}

/* ═══════════════ THEME: MODERN ═══════════════ */
.theme-modern{font-family:'Sora',system-ui,sans-serif;font-size:calc(var(--bf,11.5pt) * 0.88);line-height:1.75;color:#0f172a}
.theme-modern h1{font-family:'Sora',sans-serif;font-size:2em;font-weight:700;color:#1e40af;line-height:1.15;margin:0 0 .5em;letter-spacing:-.8px}
.theme-modern h2{font-size:1.45em;font-weight:700;color:#1e3a5f;margin:1.8em 0 .5em;padding-left:12px;border-left:4px solid #3b82f6}
.theme-modern h3{font-size:1.15em;font-weight:600;color:#1e40af;margin:1.3em 0 .35em}
.theme-modern h4{font-size:.85em;font-weight:600;color:#334155;margin:1em 0 .3em;text-transform:uppercase;letter-spacing:.6px}
.theme-modern p{margin:0 0 .85em}
.theme-modern a{color:#2563eb;text-decoration:none;border-bottom:1px solid #bfdbfe}
.theme-modern strong{font-weight:700;color:#0f172a}
.theme-modern blockquote{margin:1.2em 0;padding:.8em 1.2em;border-left:3px solid #3b82f6;background:#eff6ff;border-radius:0 6px 6px 0;color:#1e3a5f}
.theme-modern blockquote p{margin:0}
.theme-modern ul,.theme-modern ol{margin:.5em 0 .85em 1.4em}
.theme-modern li{margin:.25em 0}
.theme-modern hr{border:none;height:2px;background:linear-gradient(90deg,#3b82f6,#e0f2fe);margin:1.8em 0;border-radius:2px}
.theme-modern table{width:100%;border-collapse:collapse;margin:1em 0 1.2em;font-size:.9em}
.theme-modern thead th{background:#1e40af;color:#fff;padding:8px 12px;text-align:left;font-weight:600;font-size:.82em;text-transform:uppercase;letter-spacing:.5px}
.theme-modern tbody tr{border-bottom:1px solid #e2e8f0}
.theme-modern tbody tr:nth-child(even){background:#f8fafc}
.theme-modern tbody td{padding:7px 12px}
.theme-modern mark{background:#dbeafe;color:#1e40af;padding:0 3px;border-radius:2px}

/* ═══════════════ THEME: ACADEMIC ═══════════════ */
.theme-academic{font-family:'Libre Baskerville',Palatino,serif;font-size:calc(var(--bf,11.5pt) * 0.93);line-height:1.9;color:#2c2018}
.book-page.theme-academic{background:#fff !important}
.theme-academic h1{font-family:'Fraunces',serif;font-size:2em;font-weight:600;color:#3d2800;letter-spacing:-.5px;line-height:1.2;margin:0 0 .5em;text-align:center;padding-bottom:.5em;border-bottom:1px solid var(--gold2)}
.theme-academic h1::after{content:'❧';display:block;text-align:center;color:var(--gold2);font-size:.45em;margin-top:.3em}
.theme-academic h2{font-family:'Fraunces',serif;font-size:1.5em;font-weight:300;font-style:italic;color:#4a2c00;margin:1.7em 0 .5em}
.theme-academic h3{font-family:'Libre Baskerville',serif;font-size:1.12em;font-weight:700;color:#5a3810;margin:1.3em 0 .4em;letter-spacing:.3px}
.theme-academic h4{font-size:1em;font-weight:400;font-style:italic;color:#6b4c25;margin:1em 0 .3em}
.theme-academic p{margin:0 0 .9em;text-align:justify;hyphens:auto}
.theme-academic a{color:#7c4c00;text-decoration:underline;text-underline-offset:2px}
.theme-academic strong{font-weight:700;color:#2c2018}
.theme-academic blockquote{margin:1.3em 0;padding:.7em 1.2em;border-left:2px solid var(--gold2);color:#5a4030;font-style:italic;background:rgba(184,134,11,.06)}
.theme-academic blockquote p{margin:0;text-align:left}
.theme-academic ul,.theme-academic ol{margin:.6em 0 .9em 1.6em}
.theme-academic li{margin:.25em 0}
.theme-academic hr{border:none;border-top:1px solid var(--gold2);margin:1.8em auto;width:50%}
.theme-academic table{width:100%;border-collapse:collapse;margin:1em 0 1.2em;font-size:.9em}
.theme-academic thead th{background:#4a2c00;color:#fdf7ef;padding:8px 12px;text-align:left;font-weight:700;font-size:.85em}
.theme-academic tbody tr{border-bottom:1px solid #ddd0b8}
.theme-academic tbody tr:nth-child(even){background:rgba(184,134,11,.05)}
.theme-academic tbody td{padding:7px 12px}
.theme-academic mark{background:#fdf3d0;color:#5a3810;padding:0 2px}

/* ═══════════════ THEME: HANDWRITTEN ═══════════════ */
.theme-handwritten{font-family:'Kalam',cursive;font-size:var(--bf,12pt);line-height:1.9;color:#2d2520}
.book-page.theme-handwritten{background:#fff !important}
.theme-handwritten h1{font-family:'Caveat',cursive;font-size:2.2em;font-weight:700;color:#3d2800;line-height:1.15;margin:0 0 .5em;padding-bottom:.3em;border-bottom:2px solid #c8a96e}
.theme-handwritten h2{font-family:'Caveat',cursive;font-size:1.6em;font-weight:700;color:#4a3520;margin:1.5em 0 .45em;border-bottom:1px dashed #c8a96e;padding-bottom:.15em}
.theme-handwritten h3{font-family:'Caveat',cursive;font-size:1.25em;font-weight:700;color:#5a4030;margin:1.2em 0 .35em}
.theme-handwritten h4{font-family:'Kalam',cursive;font-size:1.08em;font-weight:700;color:#6b4c25;margin:1em 0 .3em;font-style:italic}
.theme-handwritten p{margin:0 0 .9em}
.theme-handwritten a{color:#8b3a00;text-decoration:underline;text-underline-offset:3px}
.theme-handwritten strong{font-weight:700;color:#2d2520}
.theme-handwritten blockquote{margin:1.3em 0;padding:.7em 1.2em;border-left:3px solid #c8a96e;color:#5a4030;font-style:italic;background:rgba(200,169,110,.1);border-radius:0 5px 5px 0}
.theme-handwritten blockquote p{margin:0}
.theme-handwritten ul,.theme-handwritten ol{margin:.6em 0 .9em 1.6em}
.theme-handwritten li{margin:.3em 0}
.theme-handwritten hr{border:none;border-top:2px dashed #c8a96e;margin:1.8em auto;width:55%}
.theme-handwritten table{width:100%;border-collapse:collapse;margin:1em 0 1.2em;font-size:.9em}
.theme-handwritten thead th{background:#5a3820;color:#fefcf5;padding:8px 12px;text-align:left;font-weight:700;font-family:'Caveat',cursive;font-size:1.1em;letter-spacing:.3px}
.theme-handwritten tbody tr{border-bottom:1px dashed #ddd0b8}
.theme-handwritten tbody tr:nth-child(even){background:rgba(200,169,110,.07)}
.theme-handwritten tbody td{padding:7px 12px}
.theme-handwritten mark{background:#fff3b0;color:#5a3810;padding:0 3px;border-radius:2px}

/* ═══════════════ SHARED CODE BLOCKS ═══════════════ */
.book-page pre{background:#f8f9fa;border-left:3px solid #94a3b8;border-radius:0 6px 6px 0;padding:12px 14px;margin:.8em 0 1em;overflow-x:auto;font-size:.79em;line-height:1.65}
.theme-academic .book-page pre,.book-page.theme-academic pre{background:#f5ede0;border-color:#d4b896;border-left-color:var(--gold2)}
.book-page pre code{background:transparent !important;border:none;padding:0;font-family:'JetBrains Mono',monospace;font-size:1em;color:#374151}
.book-page code:not(pre code){background:#f3f4f6;border:1px solid #e5e7eb;border-radius:3px;padding:1px 5px;font-family:'JetBrains Mono',monospace;font-size:.83em;color:#b91c1c}
.theme-academic .book-page code:not(pre code){background:#f0e8d8;border-color:#d4b896;color:#92400e}
.theme-modern .book-page code:not(pre code){background:#eff6ff;border-color:#bfdbfe;color:#1d4ed8}
.book-page img{max-width:100%;height:auto;display:block;margin:.8em auto;border-radius:3px}
.book-figure{margin:1.5em 0;text-align:center}
.book-figure img{margin:0 auto}
.book-figure figcaption{font-size:.83em;color:#666;margin-top:6px;font-style:italic}

/* ═══════════════ COVER PAGE ═══════════════ */
.book-cover{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0;height:260px;max-height:260px;text-align:center;padding:1.6em 2.5em;background:linear-gradient(160deg,#111c38 0%,#1e3163 45%,#111c38 100%);color:#fff;border-radius:2px;position:relative;overflow:hidden;margin:0}
.book-cover::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(255,255,255,.018) 2px,rgba(255,255,255,.018) 4px);pointer-events:none}
.book-cover::after{content:'';position:absolute;top:0;left:0;right:0;height:4px;background:linear-gradient(90deg,transparent,#c9a84c 30%,#f0d080 50%,#c9a84c 70%,transparent)}
.book-cover-ornament{font-size:1.5em;opacity:.35;margin-bottom:.25em;letter-spacing:.3em;color:#c9a84c;position:relative}
.book-cover-title{font-family:'DM Serif Display','Fraunces',serif;font-size:2em;font-weight:400;line-height:1.18;margin-bottom:.12em;color:#f0e6c8;letter-spacing:-.5px;text-shadow:0 2px 24px rgba(0,0,0,.5);position:relative}
.book-cover-subtitle{font-size:.92em;color:rgba(240,230,200,.7);margin-bottom:.6em;font-style:italic;letter-spacing:.02em;position:relative;max-width:480px}
.book-cover-rule{width:70px;height:1px;background:linear-gradient(90deg,transparent,#c9a84c,transparent);margin:0 auto .6em;position:relative}
.book-cover-rule::before,.book-cover-rule::after{content:'◆';position:absolute;top:50%;transform:translateY(-50%);font-size:.4em;color:#c9a84c}
.book-cover-rule::before{left:-18px}
.book-cover-rule::after{right:-18px}
.book-cover-author{font-size:.78em;color:rgba(240,230,200,.55);letter-spacing:.22em;text-transform:uppercase;position:relative;font-family:'Sora',sans-serif}
.theme-modern .book-cover{background:linear-gradient(160deg,#0f1f45 0%,#1e40af 50%,#0f1f45 100%)}
.theme-modern .book-cover::after{background:linear-gradient(90deg,transparent,#3b82f6 30%,#93c5fd 50%,#3b82f6 70%,transparent)}
.theme-modern .book-cover-title,.theme-modern .book-cover-subtitle,.theme-modern .book-cover-author{color:#e0f2fe}
.theme-modern .book-cover-subtitle{color:rgba(224,242,254,.65)}
.theme-modern .book-cover-author{color:rgba(224,242,254,.5)}
.theme-modern .book-cover-ornament,.theme-modern .book-cover-rule{color:#93c5fd}
.theme-modern .book-cover-rule{background:linear-gradient(90deg,transparent,#3b82f6,transparent)}
.theme-modern .book-cover-rule::before,.theme-modern .book-cover-rule::after{color:#93c5fd}
.theme-academic .book-cover{background:linear-gradient(160deg,#1e1208 0%,#3d2200 50%,#1e1208 100%)}
.theme-academic .book-cover::after{background:linear-gradient(90deg,transparent,#b8860b 30%,#d4a843 50%,#b8860b 70%,transparent)}
.theme-handwritten .book-cover{background:linear-gradient(160deg,#2d2010 0%,#4a3218 50%,#2d2010 100%)}
.theme-handwritten .book-cover-title{font-family:'Caveat',cursive;font-size:2.3em}
.theme-handwritten .book-cover-subtitle{font-family:'Kalam',cursive}
.theme-handwritten .book-cover::after{background:linear-gradient(90deg,transparent,#c8a96e 30%,#e8c98e 50%,#c8a96e 70%,transparent)}

/* ═══════════════ CUSTOM CALLOUT BLOCKS ═══════════════ */
.callout{margin:1em 0;padding:11px 15px 11px 36px;border-radius:6px;position:relative;font-size:.94em}
.callout::before{position:absolute;left:13px;top:15px;font-size:17px;line-height:1}
.callout p{margin:0 0 .35em;text-align:left}.callout p:last-child{margin:0}
.callout strong{display:inline-block;margin-bottom:3px;font-size:.88em}
.callout-title{font-size:.8em;font-weight:700;text-transform:uppercase;letter-spacing:.07em;margin-bottom:4px;display:block}
.c-info{background:#eff6ff;border-left:3px solid #3b82f6;color:#1e3a5f}.c-info::before{content:'ℹ';color:#3b82f6}
.c-warning{background:#fffbeb;border-left:3px solid #f59e0b;color:#78350f}.c-warning::before{content:'⚠';color:#f59e0b}
.c-danger{background:#fff1f2;border-left:3px solid #f43f5e;color:#881337}.c-danger::before{content:'✕';color:#f43f5e}
.c-tip{background:#f0fdf4;border-left:3px solid #22c55e;color:#14532d}.c-tip::before{content:'✦';color:#22c55e}
.c-note{background:#faf5ff;border-left:3px solid #a855f7;color:#581c87}.c-note::before{content:'✎';color:#a855f7}
.c-sidebar{float:right;width:42%;margin:0 0 1em 1.3em;padding:10px 12px;background:#f8f9fa;border-left:3px solid #6b7280;font-size:.87em;clear:right}.c-sidebar::before{display:none}

/* ═══════════════ BOOK STRUCTURE ═══════════════ */
.book-toc{margin:1.5em 0;padding:1em 1.4em;border-radius:6px}
.book-toc .toc-title{font-weight:700;font-size:1.08em;margin-bottom:.8em}
.book-toc ol{margin:0;padding-left:1.4em}
.book-toc li{margin-bottom:4px;font-size:.92em}
.book-toc a{color:inherit;text-decoration:none;border-bottom:1px dotted currentColor}
.book-toc a:hover{border-bottom-style:solid}
.chapter-break{text-align:center;margin:2em 0;padding:1.8em 0;border-top:2px solid currentColor;border-bottom:2px solid currentColor}
.chapter-number{font-size:.73em;font-weight:600;text-transform:uppercase;letter-spacing:.2em;opacity:.6;margin-bottom:7px;font-family:'Sora',sans-serif}
.chapter-title{font-family:'DM Serif Display','Fraunces',serif;font-size:1.75em;font-weight:600}
.two-col{column-count:2;column-gap:2em;margin:1.2em 0}
.page-break-visual{border-top:2px dashed #ccc;text-align:center;color:#aaa;font-size:10.5px;margin:1.8em 0;font-family:'Sora',sans-serif;position:relative}
.page-break-visual::after{content:'Page Break';background:white;padding:0 8px;position:relative;top:-7px;display:inline-block}
.theme-academic .page-break-visual::after,.theme-academic.book-page .page-break-visual::after{background:#fff}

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
.print-tip-steps code{background:var(--surface2);border-radius:4px;padding:1px 6px;color:var(--gold);font-family:'JetBrains Mono',monospace;font-size:10.5px}
.print-tip-actions{display:flex;gap:9px;justify-content:flex-end}

/* ═══════════════ STATUS BAR ═══════════════ */
#statusbar{display:flex;align-items:center;gap:1.25rem}
.status-dot{width:6px;height:6px;border-radius:50%;background:var(--uwc-color-success);flex-shrink:0}
#status-msg{transition:color .25s;color:var(--uwc-text-muted)}
#status-msg.ok{color:var(--uwc-color-success)}
#status-msg.err{color:var(--uwc-color-danger)}

/* ═══════════════ AI GUIDE MODAL ═══════════════ */
.ai-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,#0f0c29 0%,#1a0e3a 40%,#0d1b3e 100%);padding:32px 28px 28px;text-align:center, margin-bottom:1rem}
.ai-hero-glow{position:absolute;top:-60px;left:50%;transform:translateX(-50%);width:340px;height:200px;background:radial-gradient(ellipse,rgba(168,85,247,.35) 0%,transparent 70%);pointer-events:none}
.ai-hero-title{font-family:'DM Serif Display','Fraunces',serif;font-size:22px;font-weight:400;color:#f0e8ff;margin-bottom:8px;line-height:1.25}
.ai-hero-sub{font-size:12.5px;color:rgba(224,214,255,.7);max-width:450px;margin:0 auto;line-height:1.65}
.ai-hero-hint{font-size:10.5px;color:rgba(200,180,255,.45);letter-spacing:.03em}
.ai-steps-title{font-size:10.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin-bottom:14px}
.ai-tags-title{font-size:10.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.1em;margin-bottom:12px}
html[data-uwc-color-scheme="light"] .ai-hero{background:linear-gradient(135deg,#1e1245 0%,#2e1f6e 40%,#1a2a6e 100%)}

/* ═══════════════ MOBILE: one pane at a time ═══════════════ */
.mobile-tabs{display:none}
@media (max-width:768px){
  .mobile-tabs{display:inline-flex;margin:.5rem .75rem}
  .hide-sm,#doc-mode-select{display:none}
  .doc-title strong{display:none}
  #main uwc-splitter-panel{display:none!important}
  bc-app.mv-editor #editor-panel,
  bc-app.mv-preview #preview-panel,
  bc-app.mv-settings #inspector-panel{display:flex!important;flex:1 1 100%!important;width:100%!important;max-width:none!important;min-width:0}
  #editor{font-size:.9rem;padding:.75rem}
  #preview-scroll{padding:.75rem .5rem 1.5rem}
  #statusbar #status-msg,#statusbar #sb-read{display:none}
}

/* ═══════════════ PRINT ═══════════════ */
@media print{
  html,body{background:#fff}
  .fmt-bar,.panel-bar,.mobile-tabs,uwc-toast,[slot^="header"],[slot^="status"]{display:none!important}
  #workspace,#main,#preview-panel{position:static!important;display:block!important;height:auto!important;overflow:visible!important}
  #editor-panel,#inspector-panel{display:none!important}
  #preview-panel{width:100%}
  #preview-scroll{background:#fff!important;padding:0;overflow:visible}
  .book-page{box-shadow:none;border-radius:0;margin:0;max-width:100%;break-after:page}
  .book-page:last-child{break-after:avoid}
  .book-cover{min-height:0!important;height:89mm!important;max-height:89mm!important;overflow:hidden!important;padding:8mm 20mm!important}
}

/* ═══════════════ UWC COMPONENT TOKENS ═══════════════ */
uwc-toast{z-index:9999}

/* ═══════════════ MERMAID DIAGRAMS (all modes) ═══════════════ */
/* One standard footprint everywhere: the diagram scales (useMaxWidth) to a
   fixed container width, so book / question / notes all look the same. */
.book-page .mermaid{
  --mermaid-width:430px;
  width:100%;
  max-width:var(--mermaid-width);
  margin:1.1em auto;
  text-align:center;
  background:#fff;
  border:1px solid #e5e7eb;
  border-radius:6px;
  padding:12px;
}
.book-page .mermaid svg{width:100%;max-width:100%;height:auto;display:block;margin:0 auto}
.theme-academic .mermaid{background:#fdfaf3;border-color:#e7dcc4}

/* ═══════════════ NOTES MODE (compact) ═══════════════ */
#preview-scroll:has(.notes-page){background:#9aa0ab}
html[data-uwc-color-scheme="light"] #preview-scroll:has(.notes-page){background:#c9cdd6}
.book-page.notes-page{max-width:880px}
.notes-page .page-inner{padding:1.4cm 1.6cm}
.notes-page.theme-classic,.notes-page.theme-academic,
.notes-page.theme-modern,.notes-page.theme-handwritten{line-height:1.5}
.notes-page h1{margin:0 0 .35em;font-size:1.7em}
.notes-page h2{margin:.9em 0 .3em}
.notes-page h3{margin:.7em 0 .25em}
.notes-page p{margin:0 0 .5em}
.notes-page ul,.notes-page ol{margin:.3em 0 .55em 1.4em}
.notes-page li{margin:.12em 0}
.notes-page .callout{margin:.7em 0}
.notes-page blockquote{margin:.7em 0}
.notes-page table{margin:.6em 0}
.notes-page pre{margin:.55em 0}

/* ═══════════════ QUESTION MODE ═══════════════ */
#preview-scroll:has(.question-page){background:#9aa0ab}
html[data-uwc-color-scheme="light"] #preview-scroll:has(.question-page){background:#c9cdd6}
.book-page.question-page .page-inner{padding:1.6cm 1.8cm}
.question-page{line-height:1.7}
.question-page > .page-inner > ol,
.question-page > .page-inner > p{margin:0 0 .7em}

/* Paper / exam header */
.paper-header{text-align:center;border-bottom:2px solid #222;padding-bottom:12px;margin-bottom:18px}
.paper-school{font-family:'DM Serif Display',serif;font-size:1.5em;color:#1a2744;margin-bottom:2px}
.paper-title{font-weight:700;font-size:1.3em;color:#111;letter-spacing:.02em}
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
.paper-section{background:#1a2744;color:#fff;font-weight:600;font-size:.9em;padding:6px 12px;border-radius:4px;margin:1.4em 0 .9em;letter-spacing:.02em}
.theme-modern .paper-section{background:#1e40af}
.theme-academic .paper-section{background:#4a2c00}
.theme-handwritten .paper-section{background:#5a3820}

/* Inline fill-in blank */
.inline-blank{display:inline-block;border-bottom:1.5px solid #555;height:1.05em;vertical-align:bottom;margin:0 2px}

/* Ruled answer space */
.answer-lines{margin:.5em 0 1.1em}
.answer-line{height:1.9em;border-bottom:1px solid #b9c0cc}
.theme-academic .answer-line,.theme-handwritten .answer-line{border-bottom-color:#d4b896}

/* Match the following */
.match-block{display:flex;gap:2.5em;margin:.8em 0 1.2em;justify-content:space-between}
.match-col{flex:1;display:flex;flex-direction:column;gap:.7em}
.match-item{display:flex;align-items:center;gap:8px;font-size:.95em}
.match-left .match-item{justify-content:flex-start}
.match-right .match-item{justify-content:flex-start}
.match-item .m-key{font-weight:700;min-width:1.4em;color:#1a2744}
.match-item .m-text{flex:1}
.match-item .m-dot{width:9px;height:9px;border:1.5px solid #1a2744;border-radius:50%;flex-shrink:0}
.match-left .match-item .m-dot{margin-left:auto}

/* Vertical math sum */
.math-sum{display:inline-flex;margin:.4em 0}
.ms-stack{display:inline-block;font-family:'JetBrains Mono',monospace;font-size:1.15em}
.ms-row{display:flex;justify-content:flex-end;align-items:center;gap:.5em;letter-spacing:.18em}
.ms-row .ms-op{min-width:1em;text-align:left;font-weight:700}
.ms-row .ms-num{text-align:right}
.ms-bar{border-top:1px solid #222;margin-top:6px}
.ms-ans{height:1.5em;border-bottom:1px solid #222;margin-top:8px}

/* Row of independent sum problems (roomy, like a workbook) */
.math-sums{display:flex;flex-wrap:wrap;gap:2.2em 3.4em;margin:1em 0 1.6em}
.ms-cell{display:flex;flex-direction:column;align-items:center;gap:8px}
.ms-cell .ms-label{font-size:.85em;font-weight:700;color:#1a2744;align-self:flex-start}
.ms-cell .math-sum{margin:0}

/* Multiple choice — options laid out in a single wrapping row */
.mcq{margin:.5em 0 1.1em}
.mcq-q{font-weight:600;margin-bottom:.45em}
.mcq-opts{display:flex;flex-wrap:wrap;gap:.5em 1.8em;padding-left:.4em}
.mcq-opt{display:flex;align-items:center;gap:7px;font-size:.95em}
.mcq-opt .mcq-box{width:15px;height:15px;border:1.5px solid #555;border-radius:3px;flex-shrink:0}
.mcq-opt .mcq-let{font-weight:700;color:#1a2744}

/* Geometric shapes to name */
.shapes-row{display:flex;flex-wrap:wrap;gap:1.6em 2.2em;margin:.9em 0 1.2em;justify-content:flex-start}
.shape-cell{display:flex;flex-direction:column;align-items:center;gap:8px}
.shape-svg{color:#1a2744;display:block}
.theme-modern .shape-svg{color:#1e40af}
.theme-academic .shape-svg{color:#4a2c00}
.theme-handwritten .shape-svg{color:#5a3820}
.shape-blank{width:90px;height:0;border-bottom:1px solid #888}

/* Addition pyramid — each cell is the sum of the two below it.
   inline-flex so several pyramids flow into a wrapping grid. */
.add-pyramid{position:relative;display:inline-flex;flex-direction:column;align-items:center;
  padding:18px 18px 14px;margin:.4em 1.4em 1.1em 0;vertical-align:top}
.add-pyramid .pyr-row{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:5px;margin:2px 0}
.add-pyramid .pyr-cell{min-width:30px;height:30px;display:flex;align-items:center;justify-content:center;
  background:#fff;border:1.6px solid #4a4a4a;border-radius:6px;padding:0 6px;
  font-family:'JetBrains Mono',monospace;font-weight:700;font-size:.95em;color:#1a1a1a;box-shadow:0 1px 2px rgba(0,0,0,.12)}
.add-pyramid .pyr-cell.blank{background:#fff}
.add-pyramid .pyr-op{position:relative;z-index:1;color:#e02424;font-weight:700;font-size:.85em}
.add-pyramid .pyr-arrows{position:relative;z-index:1;display:flex;justify-content:center;gap:16px;
  color:#5a6472;font-size:.82em;line-height:1;margin:1px 0}
.add-pyramid .pyr-arr{display:inline-flex;gap:18px}
`;
