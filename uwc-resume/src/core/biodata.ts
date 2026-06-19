// ═══════════════════════════════════════════════════════════════
//  Bio Data renderer — wraps the rich-text editor's HTML in one of
//  the decorative marriage-biodata frames. A consistent skeleton
//  (corners, watermark, invocation, name title, photo, body) is
//  emitted; each template's CSS reveals only the parts it needs.
//  The body HTML comes straight from uwc-editor, so it stays
//  self-contained for the PDF / DOCX exporters.
// ═══════════════════════════════════════════════════════════════
import type { BiodataTemplateKey } from './types.js';

/** Templates that render the person's name as a big header title. */
const NAME_TITLE: BiodataTemplateKey[] = ['goldleaf'];

/** A "Name" / "Full Name" row (but not Father's / Mother's Name). */
function isNameLabel(label: string): boolean {
  const l = label.toLowerCase();
  return l.includes('name') && !l.includes('father') && !l.includes('mother');
}

/** Pull the candidate's name out of the body for the header title. */
function extractName(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  for (const p of Array.from(div.querySelectorAll('p'))) {
    const strong = p.querySelector('strong');
    if (strong && isNameLabel(strong.textContent || '')) {
      const full = p.textContent || '';
      return full.slice((strong.textContent || '').length).replace(/^[:\s]+/, '').trim();
    }
  }
  return '';
}

/** Remove the first name row (it becomes the header title instead). */
function stripFirstNameRow(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  for (const p of Array.from(div.querySelectorAll('p'))) {
    const strong = p.querySelector('strong');
    if (strong && isNameLabel(strong.textContent || '')) { p.remove(); break; }
  }
  return div.innerHTML;
}

/** Render the biodata page for the given decorative template. */
export function renderBiodata(
  bodyHtml: string,
  tpl: BiodataTemplateKey,
  photoUrl: string | null,
): string {
  const photo = photoUrl
    ? `<img class="bio-photo" src="${photoUrl}" alt="Photo">`
    : `<div class="bio-photo bio-photo-ph">👤</div>`;

  const usesNameTitle = NAME_TITLE.includes(tpl);
  const name = usesNameTitle ? extractName(bodyHtml) : '';
  const body = usesNameTitle ? stripFirstNameRow(bodyHtml) : bodyHtml;

  return `
<div class="bio bio-${tpl}">
  <div class="bio-corner tl"></div>
  <div class="bio-corner tr"></div>
  <div class="bio-corner bl"></div>
  <div class="bio-corner br"></div>
  <div class="bio-frame">
    <div class="bio-watermark"></div>
    <div class="bio-photo-wrap">${photo}</div>
    <div class="bio-head">
      <div class="bio-om">॥ श्री गणेशाय नमः ॥</div>
      <div class="bio-name">${name}</div>
    </div>
    <div class="bio-body">${body}</div>
  </div>
</div>`;
}
