// ════════════════════════════════════════════════════════════════
//  ResumeForge chrome CSS — injected once at startup (see main.ts).
//  @uwckit/components is the design source of truth; this stylesheet
//  provides the dark workspace shell (menubar header, editor│preview
//  splitter, A4 preview surface, status bar) and a few minimal uwc-*
//  token overrides. The resume designs live in styles/templates.ts.
// ════════════════════════════════════════════════════════════════
export const chromeCss = String.raw`
/* ═══════════════ RESET & ROOT ═══════════════ */
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#0d1117;--sidebar:#161b22;--border:#30363d;--tp:#e6edf3;
  --ts:#8b949e;--tm:#6e7681;--accent:#58a6ff;--success:#3fb950;
  --btn:#21262d;--btnb:#30363d;--mono:'JetBrains Mono',monospace;
  --editor-fg:#c9d1d9;--canvas:#d4d4d4;
}
/* Light workspace theme — flips the chrome tokens the menubar / panels
   consume. The resume preview stays on white paper regardless. */
html.rf-light{
  --bg:#eef1f5;--sidebar:#ffffff;--border:#d0d7de;--tp:#1f2328;
  --ts:#57606a;--tm:#6e7781;--btn:#f3f4f6;--btnb:#d0d7de;
  --editor-fg:#1f2328;--canvas:#c2c6cf;
}
html,body{height:100%;overflow:hidden;background:var(--bg);color:var(--tp);font-family:var(--mono)}

/* App shell becomes the flex column container; wrapper components are
   transparent to layout so the header / splitter / status bar stack. */
rf-app{display:flex;flex-direction:column;height:100%;width:100%;min-height:0}
rf-dialogs{display:contents}

/* ═══════════════ HEADER (uwc-menubar) ═══════════════ */
rf-header{display:block;flex-shrink:0;z-index:200}
rf-header uwc-menubar{
  display:block;
  border-bottom:1px solid var(--border);
  --uwc-menubar-bg:var(--sidebar);
  --uwc-menubar-color:var(--tp);
  --uwc-menubar-border:none;
  --uwc-menubar-height:50px;
  --uwc-menubar-padding:0 12px;
  --uwc-menubar-gap:2px;
  --uwc-menubar-item-font-size:12px;
  --uwc-menubar-item-hover-bg:var(--btn);
  --uwc-menubar-item-active-bg:var(--btn);
  --uwc-menubar-panel-bg:var(--sidebar);
  --uwc-menubar-panel-color:var(--tp);
  --uwc-menubar-panel-border:1px solid var(--border);
  --uwc-menubar-panel-shadow:0 8px 26px rgba(0,0,0,.45);
  --uwc-menubar-panel-item-hover-bg:var(--btn);
  --uwc-menubar-panel-separator-color:var(--border);
  --uwc-menubar-panel-min-width:210px;
}
/* start slot: brand + mode switch */
.brand-group{display:flex;align-items:center;gap:14px}
.brand{display:flex;align-items:center;gap:9px;font-size:13px;font-weight:600;letter-spacing:-.3px;white-space:nowrap}
.logo-mark{width:26px;height:26px;background:linear-gradient(135deg,#58a6ff,#bc8cff);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#fff;flex-shrink:0}
/* Resume / Bio Data switch — dark-chrome token tweaks */

/* end slot: photo / export / toggle */
.hdr-actions{display:flex;align-items:center;gap:8px}

/* ═══════════════ MAIN SPLITTER ═══════════════ */
#main{flex:1;overflow:hidden;display:flex;min-height:0}
#editor-panel{display:flex;flex-direction:column;border-right:1px solid var(--border);background:var(--bg)}
#preview-panel{display:flex;flex-direction:column;overflow:hidden;background:var(--canvas)}

/* ═══════════════ PANEL BARS ═══════════════ */
.panel-bar{display:flex;align-items:center;justify-content:space-between;padding:7px 12px;background:var(--sidebar);border-bottom:1px solid var(--border);font-size:10px;color:var(--tm);text-transform:uppercase;letter-spacing:.8px;flex-shrink:0}
.panel-label{display:flex;align-items:center;gap:6px;font-size:10px;color:var(--tm);text-transform:uppercase;letter-spacing:.8px}
.panel-badges{display:flex;gap:5px;align-items:center}
.pbadge{font-size:10px;padding:2px 7px;border-radius:8px;background:rgba(88,166,255,.1);color:var(--accent);border:1px solid rgba(88,166,255,.2);text-transform:none;letter-spacing:0}

/* ═══════════════ EDITOR ═══════════════ */
#editor{flex:1;width:100%;background:var(--bg);color:var(--editor-fg);border:none;outline:none;resize:none;padding:14px;font-family:var(--mono);font-size:12.5px;line-height:1.65;tab-size:2;overflow-y:auto}
#editor::-webkit-scrollbar{width:5px}
#editor::-webkit-scrollbar-thumb{background:var(--border);border-radius:3px}
/* Bio Data rich-text editor fills the panel below the bar */
#bio-editor{flex:1;min-height:0;overflow:auto;
  --uwc-editor-bg:var(--bg);
  --uwc-editor-color:var(--editor-fg);
  --uwc-editor-border:1px solid var(--border);
  --uwc-editor-toolbar-bg:var(--sidebar);
}

/* ═══════════════ PREVIEW ═══════════════ */
#preview-scroll{flex:1;overflow-y:auto;display:flex;flex-direction:column;align-items:center;padding:20px 12px 32px;gap:0;background:var(--canvas)}
#preview-scroll::-webkit-scrollbar{width:6px}
#preview-scroll::-webkit-scrollbar-thumb{background:#aaa;border-radius:3px}
.resume-page{width:210mm;background:#fff;box-shadow:0 2px 20px rgba(0,0,0,.3);position:relative}

/* ═══════════════ STATUS BAR ═══════════════ */
#statusbar{display:flex;align-items:center;gap:10px;padding:4px 12px;background:var(--sidebar);border-top:1px solid var(--border);font-size:10px;color:var(--tm);flex-shrink:0}
.status-dot{width:5px;height:5px;border-radius:50%;background:var(--success);flex-shrink:0}
#status-msg.ok{color:var(--success)}
#status-msg.err{color:#f85149}
.status-spacer{margin-left:auto}

/* ═══════════════ PRINT-TIP DIALOG ═══════════════ */
.print-tip-steps{list-style:none;margin:0 0 4px;padding:0}
.print-tip-steps li{font-size:12px;color:var(--ts);padding:7px 0;border-bottom:1px solid var(--border);display:flex;align-items:flex-start;gap:9px}
.print-tip-steps li:last-child{border-bottom:none}
.print-tip-steps .snum{background:var(--accent);color:#000;border-radius:50%;width:18px;height:18px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex-shrink:0;margin-top:1px}
.print-tip-steps code{background:var(--btn);border-radius:3px;padding:1px 6px;color:#79c0ff;font-family:var(--mono);font-size:11px}
.print-tip-actions{display:flex;gap:8px;justify-content:flex-end}

/* ═══════════════ uwc-* TOKEN TWEAKS ═══════════════ */
uwc-dialog{
  --uwc-dialog-bg:var(--sidebar);
  --uwc-dialog-color:var(--tp);
  --uwc-dialog-border:1px solid var(--border);
}

/* ═══════════════ PRINT (direct Ctrl+P fallback) ═══════════════ */
@media print{
  @page{size:A4;margin:0}
  html,body{height:auto!important;overflow:visible!important;background:#fff!important}
  rf-header,#editor-panel,.preview-toolbar,.panel-bar,#statusbar,uwc-toast,#photo-input{display:none!important}
  #main{height:auto!important;overflow:visible!important;display:block!important}
  #preview-panel{overflow:visible!important;display:block!important;background:#fff!important}
  #preview-scroll{padding:0!important;overflow:visible!important;background:#fff!important;display:block!important;align-items:unset!important}
  .resume-page{box-shadow:none!important;width:210mm!important;margin:0 auto!important;page-break-after:always}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;color-adjust:exact!important}
}
`;
