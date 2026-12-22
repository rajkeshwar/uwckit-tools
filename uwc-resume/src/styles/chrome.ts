// ════════════════════════════════════════════════════════════════
//  ResumeForge chrome CSS — injected once at startup (see main.ts).
//  @uwckit/components is the design source of truth; this stylesheet
//  provides the dark workspace shell (menubar header, editor│preview
//  splitter, A4 preview surface, status bar) and a few minimal uwc-*
//  token overrides. The resume designs live in styles/templates.ts.
// ════════════════════════════════════════════════════════════════
export const chromeCss = String.raw`
/* ═══════════════ ROOT — Lumen tokens come from @uwckit/components ═══════════════ */
*,*::before,*::after{box-sizing:border-box}
html,body{margin:0;background:var(--uwc-surface-sunken);color:var(--uwc-text);font-family:var(--uwc-font-family)}
rf-app,rf-dialogs{display:contents}
.hide-sm{}
.doc-title{display:flex;align-items:center;gap:.5rem;white-space:nowrap}
.doc-title strong{font:700 .95rem var(--uwc-font-display)}

/* ═══════════════ WORKSPACE ═══════════════ */
#workspace{flex:1;min-height:0;position:relative}
#main{height:100%;--uwc-splitter-border:none;--uwc-splitter-radius:0}
#editor-panel,#preview-panel{display:flex;flex-direction:column;min-height:0}
#editor-panel{background:var(--uwc-surface)}
#preview-panel{background:var(--uwc-surface-sunken)}

.panel-bar{display:flex;align-items:center;justify-content:space-between;padding:.45rem .85rem;background:var(--uwc-surface);border-bottom:1px solid var(--uwc-border);flex-shrink:0}
.panel-label{display:flex;align-items:center;gap:.4rem;font:700 .68rem var(--uwc-font-family);letter-spacing:.1em;text-transform:uppercase;color:var(--uwc-text-muted)}
.panel-badges{display:flex;gap:.35rem;align-items:center}

#editor{flex:1;width:100%;background:var(--uwc-surface);color:var(--uwc-text);border:none;outline:none;resize:none;padding:1rem;
  font-family:var(--uwc-font-mono);font-size:.82rem;line-height:1.65;tab-size:2;overflow-y:auto}
#editor:focus-visible{box-shadow:inset 0 0 0 2px var(--uwc-primary-line)}
#bio-editor{flex:1;min-height:0;overflow:auto}

#preview-scroll{flex:1;overflow-y:auto;display:flex;flex-direction:column;align-items:center;padding:1.5rem .75rem 2rem;background:var(--uwc-surface-sunken)}
/* The résumé is a bespoke, print-isolated A4 document surface (templates.ts). */
.resume-page{width:210mm;background:#fff;box-shadow:var(--uwc-shadow-lg);position:relative;zoom:var(--rf-pscale,1)}

/* ═══════════════ STATUS BAR ═══════════════ */
#statusbar{display:flex;align-items:center;gap:.6rem}
.status-dot{width:6px;height:6px;border-radius:50%;background:var(--uwc-color-success);flex-shrink:0}
#status-msg{color:var(--uwc-text-muted)}
#status-msg.ok{color:var(--uwc-color-success)}
#status-msg.err{color:var(--uwc-color-danger)}

/* ═══════════════ PRINT-TIP DIALOG ═══════════════ */
.print-tip-steps{list-style:none;margin:0 0 4px;padding:0}
.print-tip-steps li{font-size:.85rem;color:var(--uwc-text-secondary);padding:.5rem 0;border-bottom:1px solid var(--uwc-border);display:flex;align-items:flex-start;gap:.6rem}
.print-tip-steps li:last-child{border-bottom:none}
.print-tip-steps .snum{background:var(--uwc-color-primary);color:var(--uwc-on-primary,#fff);border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700;flex-shrink:0}
.print-tip-steps code{background:var(--uwc-surface-sunken);border-radius:6px;padding:1px 6px;font-family:var(--uwc-font-mono);font-size:.78rem}
.print-tip-actions{display:flex;gap:.5rem;justify-content:flex-end}

/* ═══════════════ MOBILE: one pane at a time ═══════════════ */
.mobile-tabs{display:none}
@media screen and (max-width:768px){
  .mobile-tabs{display:inline-flex;margin:.5rem .75rem}
  .hide-sm,#mode-switch{display:none}
  .doc-title uwc-tag,.doc-title strong{display:none}
  #main uwc-splitter-panel{display:none!important}
  rf-app.mv-editor #editor-panel,
  rf-app.mv-preview #preview-panel{display:flex!important;flex:1 1 100%!important;width:100%!important;max-width:none!important;min-width:0;border-right:none}
  #editor{font-size:.9rem;padding:.75rem}
  #preview-scroll{padding:.75rem .5rem 1.5rem;overflow-x:auto}
  #statusbar span:not(.status-dot):not(#status-msg){display:none}
}

/* ═══════════════ PRINT (direct Ctrl+P fallback) ═══════════════ */
@media print{
  @page{size:A4;margin:0}
  html,body{background:#fff!important}
  #editor-panel,.panel-bar,.mobile-tabs,uwc-toast,#photo-input,[slot^="header"],[slot^="status"]{display:none!important}
  #workspace,#main,#preview-panel,#preview-scroll{position:static!important;height:auto!important;overflow:visible!important;display:block!important;background:#fff!important;padding:0!important}
  .resume-page{box-shadow:none!important;width:210mm!important;margin:0 auto!important;page-break-after:always;zoom:1!important}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
}
`;
