// ═══════════════════════════════════════════════════════════════
//  Template renderers — turn the structured ResumeData into the HTML
//  for each of the seven resume designs. The output is plain HTML
//  injected into the preview page and re-used verbatim by the PDF /
//  DOCX exporters, so it must stay self-contained (no custom
//  elements): the contact-bar icons are therefore inline SVG.
// ═══════════════════════════════════════════════════════════════
import type { ResumeData, TemplateKey } from './types.js';

type Renderer = (data: ResumeData, photoUrl: string | null) => string;

const sectionHtml = (s: ResumeData['sections'][number]): string =>
  `<div class="rsection"><h2>${s.title}</h2>${s.items.join('')}</div>`;

const photoImg = (photoUrl: string | null): string =>
  photoUrl ? `<img class="photo" src="${photoUrl}" alt="Photo">` : '';

function renderClassic(data: ResumeData, photoUrl: string | null): string {
  const { name, subtitle, contact, sections } = data;
  return `
<div class="tpl-classic">
  <div class="rh">
    <div class="rh-left">
      <h1>${name}</h1>
      <p class="rsubtitle">${subtitle}</p>
      <div class="rcontact">${contact}</div>
    </div>
    ${photoImg(photoUrl)}
  </div>
  ${sections.map(sectionHtml).join('')}
</div>`;
}

function renderModern(data: ResumeData, photoUrl: string | null): string {
  const { name, subtitle, contact, sections } = data;
  return `
<div class="tpl-modern">
  <div class="rh-band">
    <div class="rh-left">
      <h1>${name}</h1>
      <p class="rsubtitle">${subtitle}</p>
      <div class="rcontact">${contact}</div>
    </div>
    ${photoImg(photoUrl)}
  </div>
  <div class="rbody">
    ${sections.map(sectionHtml).join('')}
  </div>
</div>`;
}

function renderExecutive(data: ResumeData, photoUrl: string | null): string {
  const { name, subtitle, contact, sections } = data;
  // Split name for styling: first word + rest.
  const parts = name.split(' ');
  const firstName = parts[0] ?? '';
  const rest = parts.slice(1).join(' ');
  const ph = photoImg(photoUrl);
  return `
<div class="tpl-executive">
  <div class="rh">
    <div class="rh-left">
      <h1>${firstName} <span>${rest}</span></h1>
      <p class="rsubtitle">${subtitle}</p>
      <div class="rcontact">${contact}</div>
    </div>
    ${ph ? `<div class="rh-right">${ph}</div>` : ''}
  </div>
  <div class="rbody">
    ${sections.map(sectionHtml).join('')}
  </div>
</div>`;
}

function renderCompact(data: ResumeData, photoUrl: string | null): string {
  const { name, subtitle, contact, sections } = data;
  return `
<div class="tpl-compact">
  <div class="rh">
    <div class="rh-left">
      <h1>${name}</h1>
      <p class="rsubtitle">${subtitle}</p>
      <div class="rcontact">${contact}</div>
    </div>
    ${photoImg(photoUrl)}
  </div>
  ${sections.map(sectionHtml).join('')}
</div>`;
}

function renderATS(data: ResumeData): string {
  const { name, subtitle, contact, sections } = data;
  return `
<div class="tpl-ats">
  <div class="rh">
    <h1>${name}</h1>
    <p class="rsubtitle">${subtitle}</p>
    <div class="rcontact">${contact}</div>
  </div>
  ${sections.map(sectionHtml).join('')}
</div>`;
}

// Keywords that route sections to the right column / sidebar.
const FANCY1_SIDE = ['skill', 'language', 'hobby', 'hobbies', 'interest', 'certification', 'cert'];
const FANCY2_SIDEBAR = ['skill', 'language', 'hobby', 'hobbies', 'interest', 'contact', 'certification', 'cert'];

function isSideSection(title: string, keywords: string[]): boolean {
  const t = title.toLowerCase();
  return keywords.some((k) => t.includes(k));
}

/** Pick an inline-SVG icon for a contact-bar entry based on its content. */
function contactIcon(txt: string): string {
  const t = txt.toLowerCase();
  if (/\+|phone|tel|\d{7,}/.test(t))
    return `<svg class="rcontact-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2h3l1.5 3.5L6 7a9 9 0 0 0 3 3l1.5-1.5L14 10v3a1 1 0 0 1-1 1A12 12 0 0 1 2 3a1 1 0 0 1 1-1z"/></svg>`;
  if (/linkedin/.test(t))
    return `<svg class="rcontact-icon" viewBox="0 0 16 16" fill="currentColor"><path d="M2.5 1A1.5 1.5 0 1 0 2.5 4 1.5 1.5 0 0 0 2.5 1zm-1 5h2v8h-2zm3.5 0h2v1.1C7.4 6.4 8 6 9 6c2 0 3 1.3 3 3.2V14h-2v-4.5c0-1-.4-1.5-1.2-1.5S7.5 8.5 7.5 9.5V14h-2z"/></svg>`;
  if (/@/.test(t))
    return `<svg class="rcontact-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="14" height="10" rx="2"/><path d="M1 5l7 4 7-4"/></svg>`;
  if (/github/.test(t))
    return `<svg class="rcontact-icon" viewBox="0 0 16 16" fill="currentColor"><path d="M8 1C4.1 1 1 4.2 1 8.1c0 3.1 2 5.8 4.9 6.8.4.1.5-.2.5-.4v-1.5c-2 .4-2.4-.5-2.5-.9-.1-.2-.4-.9-.7-1-.2-.1-.5-.4 0-.4s.9.5 1 .7c.6 1 1.6.7 2 .5.1-.4.3-.7.5-.8-1.6-.2-3.3-.8-3.3-3.6 0-.8.3-1.5.8-2-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.6 7.6 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.5.8 1.2.8 2 0 2.8-1.7 3.4-3.3 3.6.3.2.5.7.5 1.4v2.1c0 .2.1.5.5.4A7.1 7.1 0 0 0 15 8.1C15 4.2 11.9 1 8 1z"/></svg>`;
  if (/globe|web|http|www/.test(t))
    return `<svg class="rcontact-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2a9 9 0 0 1 0 12M8 2a9 9 0 0 0 0 12"/></svg>`;
  // Location / city fallback.
  return `<svg class="rcontact-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 1.5A4.5 4.5 0 0 0 3.5 6c0 3 4.5 8.5 4.5 8.5S12.5 9 12.5 6A4.5 4.5 0 0 0 8 1.5z"/><circle cx="8" cy="6" r="1.5"/></svg>`;
}

function renderFancy1(data: ResumeData, photoUrl: string | null): string {
  const { name, subtitle, contact, sections } = data;
  const ph = photoUrl
    ? `<img class="photo" src="${photoUrl}" alt="">`
    : `<div class="photo-placeholder">👤</div>`;

  // First summary/profile section → header; the rest → body.
  let summaryHtml = '';
  const bodySections: ResumeData['sections'] = [];
  sections.forEach((s, i) => {
    const t = s.title.toLowerCase();
    if (i === 0 && (t.includes('summary') || t.includes('profile') || t.includes('objective') || t.includes('about'))) {
      summaryHtml = `<div class="rh-summary">${s.items.join('')}</div>`;
    } else {
      bodySections.push(s);
    }
  });

  const mainSections = bodySections.filter((s) => !isSideSection(s.title, FANCY1_SIDE));
  const sideSections = bodySections.filter((s) => isSideSection(s.title, FANCY1_SIDE));

  // ── Smart contact bar: extract text from the raw contact HTML, split
  //    on " | " pipe separators, then assign icons by content. ──
  const tmp = document.createElement('div');
  tmp.innerHTML = contact;
  let rawText = Array.from(tmp.querySelectorAll('p'))
    .map((p) => (p as HTMLElement).innerText || p.textContent || '')
    .join(' | ');
  if (!rawText.trim()) rawText = (tmp as HTMLElement).innerText || tmp.textContent || '';

  // Collect anchor hrefs keyed by their text, for reconstruction.
  const anchors: Record<string, string> = {};
  tmp.querySelectorAll('a').forEach((a) => {
    const key = ((a as HTMLElement).innerText || a.textContent || '').trim();
    anchors[key] = (a as HTMLAnchorElement).getAttribute('href') || '';
  });

  const parts = rawText.split(/\s*\|\s*/).map((s) => s.trim()).filter(Boolean);

  let contactBarHtml: string;
  if (parts.length > 1) {
    contactBarHtml = parts.map((part) => {
      const href = anchors[part];
      const label = href ? `<a href="${href}">${part}</a>` : part;
      return `<span class="rcontact-item">${contactIcon(part)}${label}</span>`;
    }).join('');
  } else {
    contactBarHtml = contact;
  }

  return `
<div class="tpl-fancy1">
  <div class="rh-top">
    ${ph}
    <div class="rh-info">
      <h1>${name}</h1>
      <div class="rsubtitle">${subtitle}</div>
      ${summaryHtml}
    </div>
  </div>
  <div class="rcontact-bar">${contactBarHtml}</div>
  <div class="rbody">
    <div class="col-main">
      ${mainSections.map(sectionHtml).join('')}
    </div>
    <div class="col-side">
      ${sideSections.map(sectionHtml).join('')}
    </div>
  </div>
</div>`;
}

function renderFancy2(data: ResumeData, photoUrl: string | null): string {
  const { name, subtitle, contact, sections } = data;
  const ph = photoUrl
    ? `<img class="photo" src="${photoUrl}" alt="">`
    : `<div class="photo-placeholder">👤</div>`;

  const sidebarSections = sections.filter((s) => isSideSection(s.title, FANCY2_SIDEBAR));
  const mainSections = sections.filter((s) => !isSideSection(s.title, FANCY2_SIDEBAR));

  return `
<div class="tpl-fancy2">
  <div class="sidebar">
    ${ph}
    <div class="sb-name">${name}</div>
    <div class="sb-subtitle">${subtitle}</div>
    <div class="sb-sec">
      <h2>Contact</h2>
      <div class="sb-contact">${contact}</div>
    </div>
    ${sidebarSections.map(sectionHtml).join('')}
  </div>
  <div class="maincol">
    ${mainSections.map(sectionHtml).join('')}
  </div>
</div>`;
}

export const renderers: Record<TemplateKey, Renderer> = {
  classic:   renderClassic,
  modern:    renderModern,
  executive: renderExecutive,
  compact:   renderCompact,
  ats:       renderATS,
  fancy1:    renderFancy1,
  fancy2:    renderFancy2,
};

/** Render the given template to an HTML string. */
export function renderTemplate(tpl: TemplateKey, data: ResumeData, photoUrl: string | null): string {
  return renderers[tpl](data, photoUrl);
}
