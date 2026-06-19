// ═══════════════════════════════════════════════════════════════
//  Markdown engine — configures `marked` (loaded via CDN) and parses
//  the resume Markdown into a structured { name, subtitle, contact,
//  sections } model consumed by the template renderers.
// ═══════════════════════════════════════════════════════════════
import type { ResumeData, ResumeSection } from './types.js';

let configured = false;

/** Apply marked options once (GFM + soft line-breaks). */
export function configureMarked(): void {
  if (configured) return;
  marked.setOptions({ breaks: true, gfm: true });
  configured = true;
}

/** Render an arbitrary Markdown string to HTML. */
export function parseMd(md: string): string {
  configureMarked();
  return marked.parse(md);
}

/**
 * Parse the resume Markdown into a structured model.
 *
 * Everything before the first `<hr>` (or the first `##`) is the header:
 * the `<h1>` is the name, the first `<p>` is the subtitle, and any
 * remaining blocks are contact info. Each `##` then opens a section
 * whose following blocks become its items.
 */
export function parseResume(md: string): ResumeData {
  const html = parseMd(md);
  const div = document.createElement('div');
  div.innerHTML = html;
  const nodes = Array.from(div.children);

  let name = '';
  let subtitle = '';
  const contact: string[] = [];
  const sections: ResumeSection[] = [];
  let inHeader = true;
  let currentSection: ResumeSection | null = null;

  for (const n of nodes) {
    if (n.tagName === 'H1') { name = n.innerHTML; continue; }
    if (n.tagName === 'HR') { inHeader = false; continue; }
    if (n.tagName === 'H2') {
      inHeader = false;
      currentSection = { title: n.innerHTML, items: [] };
      sections.push(currentSection);
      continue;
    }
    if (inHeader) {
      // First <p> after the H1 is the subtitle (the bold role line).
      if (!subtitle && n.tagName === 'P') { subtitle = n.innerHTML; continue; }
      contact.push(n.outerHTML);
    } else if (currentSection) {
      currentSection.items.push(n.outerHTML);
    }
  }

  return { name, subtitle, contact: contact.join(''), sections };
}
