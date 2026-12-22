import { html, type TemplateResult } from 'lit';

/** Leading status markers → Lumen icon + tone, so messages never ship emoji. */
const MARKERS: Record<string, [icon: string, tone: string]> = {
  '✅': ['check-circle-fill', 'success'],
  '✓': ['check-circle-fill', 'success'],
  '❌': ['x-circle-fill', 'danger'],
  '⚠': ['exclamation-triangle-fill', 'warning'],
  '🤖': ['stars', 'help'],
};

const MARKER_RE = /^(✅|✓|❌|⚠️?|🤖)\s*/u;

/** Message text without its leading marker (for plain-text props). */
export function stripMarker(s: string): string { return s.replace(MARKER_RE, ''); }

/** Inline status line: `<uwc-icon>` for the marker, then the text. */
export function statusLine(s: string): TemplateResult {
  const m = s.match(MARKER_RE);
  const [icon, tone] = m ? MARKERS[m[1]!.replace('\uFE0F', '')] ?? ['info-circle-fill', 'info'] : ['', ''];
  return html`${icon ? html`<uwc-icon name=${icon} color=${`var(--uwc-color-${tone})`} size="1em" style="vertical-align:-.12em"></uwc-icon> ` : ''}${stripMarker(s)}`;
}

/** Tiny helper for static inline icons in templates. */
export const icon = (name: string, tone?: string): TemplateResult =>
  html`<uwc-icon name=${name} size="1em" style="vertical-align:-.12em" color=${tone ? `var(--uwc-color-${tone})` : 'currentColor'}></uwc-icon>`;
