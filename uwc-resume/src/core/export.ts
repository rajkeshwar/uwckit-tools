// ═══════════════════════════════════════════════════════════════
//  Export — print-to-PDF (via an about:blank popup) and a Word-
//  compatible .doc download. Both re-use the rendered resume HTML
//  plus the template stylesheet (#rf-templates, injected by main.ts)
//  so the output matches the on-screen preview.
// ═══════════════════════════════════════════════════════════════

/** The font <link> tags from the host document, for the print/Word doc. */
function fontLinks(): string {
  return Array.from(document.querySelectorAll('link[rel="stylesheet"], link[rel="preconnect"]'))
    .map((l) => l.outerHTML)
    .join('\n');
}

/** The injected resume-template CSS (templates + print rules). */
function templateCss(): string {
  return document.getElementById('rf-templates')?.textContent ?? '';
}

/**
 * Open an about:blank popup containing only the rendered resume page +
 * template CSS, then trigger the browser's print dialog (Save as PDF).
 * Using about:blank means no file path appears in the print header.
 *
 * `fullBleed` removes the page margin so a colored, edge-to-edge design
 * (the biodata frames) fills the whole A4 sheet. Resumes keep the 16mm
 * top/bottom margin that gives clean inter-page gaps.
 */
export function doPrint(resumeHtml: string, fullBleed = false): void {
  const pageMargin = fullBleed ? '0' : '16mm 0';
  const printHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>resume</title>
${fontLinks()}
<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #fff; margin: 0; padding: 0; }

/* Physical page margin — applies to EVERY printed page top & bottom,
   giving consistent inter-page gaps. Left/right stay 0 because each
   template class already carries its own horizontal padding. Biodata
   prints full-bleed (margin 0) so its colored background reaches the edge. */
@page { size: A4; margin: ${pageMargin}; }

${templateCss()}

* { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }

.resume-page { box-shadow: none !important; width: 210mm !important; margin: 0 !important; page-break-after: always; }

/* Zero each template's own top padding so the @page margin is the sole
   top margin and page 1 doesn't get double-margined (template + @page). */
.tpl-classic            { padding-top: 0 !important; }
.tpl-modern .rh-band    { padding-top: 0 !important; }
.tpl-executive .rh      { padding-top: 0 !important; }
.tpl-compact            { padding-top: 0 !important; }
.tpl-ats                { padding-top: 0 !important; }
.tpl-fancy1 .rh-top     { padding-top: 0 !important; }
.tpl-fancy2 .sidebar,
.tpl-fancy2 .maincol    { padding-top: 0 !important; }
</style>
</head>
<body>${resumeHtml}</body>
</html>`;

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;
  win.document.open();
  win.document.write(printHtml);
  win.document.close();

  // Wait for fonts to fully render before printing.
  win.addEventListener('load', () => {
    setTimeout(() => { win.focus(); win.print(); win.close(); }, 800);
  });
}

/** Build a Word-compatible .doc Blob from the rendered resume HTML. */
export function buildDocxBlob(innerHtml: string): Blob {
  const fullHtml = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office'
xmlns:w='urn:schemas-microsoft-com:office:word'
xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset='utf-8'>
<style>
  /* Page setup */
  @page { size: A4; margin: 0; }
  body { margin: 0; padding: 0; }
  * { box-sizing: border-box; }
  /* Include template styles */
  ${templateCss()}
  /* Word-specific overrides */
  .tpl-classic,.tpl-modern,.tpl-executive,.tpl-compact,.tpl-ats { font-size: 11pt; }
  .tpl-modern .rh-band { background: #1e3659 !important; -webkit-print-color-adjust: exact; }
  .tpl-compact h2 { background: #333 !important; color: #fff !important; -webkit-print-color-adjust: exact; }
  a { color: inherit; text-decoration: none; }
  img { max-width: 100%; }
</style>
</head>
<body>${innerHtml}</body>
</html>`;

  return new Blob(['﻿', fullHtml], { type: 'application/msword' });
}

/** Trigger a download of a Blob with the given filename. */
export function dlBlob(blob: Blob, fname: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Derive a filesystem-safe slug from the first H1, falling back to "resume". */
export function getResumeTitle(md: string): string {
  const m = md.match(/^#\s+(.+)$/m);
  return m
    ? m[1]!.trim().replace(/[^a-zA-Z0-9 ]/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'resume'
    : 'resume';
}
