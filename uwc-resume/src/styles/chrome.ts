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
#editor-panel,#preview-panel,#inspector-panel{display:flex;flex-direction:column;min-height:0}
#inspector-panel{background:var(--uwc-surface);border-left:1px solid var(--uwc-border);overflow:auto}
rf-inspector{display:block;padding:1rem;text-align:left}
rf-inspector uwc-card:not(.tpl-card),rf-inspector uwc-stat{text-align:left}
.insp-label{font:700 .68rem var(--uwc-font-family);letter-spacing:.1em;text-transform:uppercase;color:var(--uwc-text-muted)}
.photo-up::part(base){display:block}
.photo-up::part(choose-button){display:block;width:100%;--uwc-button-width:100%}
.chk-text{font-size:.82rem;line-height:1.35;text-align:left;flex:1;min-width:0}
rf-inspector uwc-flex{text-align:left}
.tpl-item{cursor:pointer;border-radius:var(--uwc-radius-sm);padding:.3rem;border:1px solid transparent;min-width:0}
.tpl-item:hover{background:var(--uwc-primary-softer)}
.tpl-item.on{border-color:var(--uwc-color-primary);background:var(--uwc-primary-softer)}
.tpl-item:focus-visible{outline:2px solid var(--uwc-color-primary);outline-offset:1px}
.tpl-thumb{position:relative;width:100%;aspect-ratio:210/297;overflow:hidden;background:#fff;border:1px solid var(--uwc-border);border-radius:4px;box-shadow:var(--uwc-shadow-sm)}
.tpl-thumb-page{position:absolute;top:0;left:0;width:210mm;transform-origin:0 0;transform:scale(var(--thumb-scale,.2));pointer-events:none;text-align:left}
.tpl-name{display:block;margin-top:.35rem;font-size:.72rem;font-weight:600;text-align:center;color:var(--uwc-text-secondary)}
.tpl-item.on .tpl-name{color:var(--uwc-color-primary)}
#editor-panel{background:var(--uwc-surface)}
.pv-head{flex:none}
.pv-head .label,.insp-label{font:700 .68rem var(--uwc-font-family);letter-spacing:.1em;text-transform:uppercase;color:var(--uwc-text-muted)}
#preview-panel{background:var(--uwc-surface-sunken)}

.panel-bar{display:flex;align-items:center;justify-content:space-between;padding:.45rem .85rem;background:var(--uwc-surface);border-bottom:1px solid var(--uwc-border);flex-shrink:0}
.panel-label{display:flex;align-items:center;gap:.4rem;font:700 .68rem var(--uwc-font-family);letter-spacing:.1em;text-transform:uppercase;color:var(--uwc-text-muted)}
.panel-badges{display:flex;gap:.35rem;align-items:center}

#editor{flex:1;width:100%;background:var(--uwc-surface);color:var(--uwc-text);border:none;outline:none;resize:none;padding:1rem;
  font-family:var(--uwc-font-mono);font-size:.82rem;line-height:1.65;tab-size:2;overflow-y:auto}
#editor:focus-visible{box-shadow:inset 0 0 0 2px var(--uwc-primary-line)}
#bio-editor{flex:1;min-height:0;overflow:auto}

#preview-scroll{flex:1;overflow-y:auto;display:flex;flex-direction:column;align-items:center;gap:1rem;padding:1.5rem .75rem 2rem;background:var(--uwc-surface-sunken)}
/* The résumé is a bespoke, print-isolated A4 document surface (templates.ts). */
.resume-page{width:210mm;background:#fff;box-shadow:var(--uwc-shadow-lg);position:relative;zoom:var(--rf-pscale,1)}

/* ═══════════════ STATUS BAR ═══════════════ */
#statusbar{display:flex;align-items:center;gap:1.25rem}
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
  rf-app.mv-preview #preview-panel,
  rf-app.mv-inspector #inspector-panel{display:flex!important;flex:1 1 100%!important;width:100%!important;max-width:none!important;min-width:0;border-right:none}
  #editor{font-size:.9rem;padding:.75rem}
  #preview-scroll{padding:.75rem .5rem 1.5rem;overflow-x:auto}
  #print-tip{display:none}
}

/* ═══════════════ PRINT (direct Ctrl+P fallback) ═══════════════ */
@media print{
  @page{size:A4;margin:0}
  html,body{background:#fff!important}
  #editor-panel,#inspector-panel,.panel-bar,.mobile-tabs,uwc-toast,#photo-input,[slot^="header"],[slot^="status"]{display:none!important}
  #workspace,#main,#preview-panel,#preview-scroll{position:static!important;height:auto!important;overflow:visible!important;display:block!important;background:#fff!important;padding:0!important}
  .resume-page{box-shadow:none!important;width:210mm!important;margin:0 auto!important;page-break-after:always;zoom:1!important}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
}
`;
