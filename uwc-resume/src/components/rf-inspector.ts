// ═══════════════════════════════════════════════════════════════
//  <rf-inspector> — the right-hand panel from the Lumen design
//  proposal: ATS score, checks, template picker, photo & layout.
//  Light DOM; reads state from the controller, which calls
//  requestUpdate() after each render.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { parseResume } from '../core/markdown.js';
import { renderTemplate } from '../core/templates.js';
import { renderBiodata } from '../core/biodata.js';
import { controller } from '../core/controller.js';
import { TEMPLATE_OPTIONS, BIODATA_TEMPLATE_OPTIONS } from '../core/types.js';

export interface AtsCheck { ok: boolean; text: string; }
export interface AtsReport { score: number; checks: AtsCheck[]; }

/** Accent colour of each template's mini preview tile. */
const ACCENT: Record<string, string> = {
  classic: '#374151', modern: '#2f6fe4', executive: '#b8902f', compact: '#0f766e',
  ats: '#6b7280', fancy1: '#2f855a', fancy2: '#1f2937',
  blossom: '#e58aa6', goldleaf: '#c9a84c', royal: '#7b2d8e', maple: '#c2571a',
};

export class RfInspector extends LitElement {
  static properties = { ats: { state: true } };
  ats: AtsReport | null = null;

  createRenderRoot(): HTMLElement { return this; }

  /** First score seen this session — the "last draft" the delta compares to. */
  private baseline: number | null = null;

  private ro?: ResizeObserver;

  connectedCallback(): void {
    super.connectedCallback();
    // Scale the A4 miniatures to whatever width the tiles get from the splitter.
    this.ro = new ResizeObserver(() => this.fitThumbs());
    this.ro.observe(this);
  }
  disconnectedCallback(): void { this.ro?.disconnect(); super.disconnectedCallback(); }
  updated(): void { this.fitThumbs(); }

  private fitThumbs(): void {
    const t = this.querySelector('.tpl-thumb') as HTMLElement | null;
    if (t && t.clientWidth) this.style.setProperty('--thumb-scale', String(t.clientWidth / 793.7));
  }

  /** A tile: a scaled-down render of the real template, with the user's own content. */
  private tile(label: string, page: string, active: boolean, pick: () => void): TemplateResult {
    return html`
      <div class="tpl-item ${active ? 'on' : ''}" role="button" tabindex="0"
        aria-label=${label} aria-pressed=${active ? 'true' : 'false'}
        @click=${pick}
        @keydown=${(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}>
        <div class="tpl-thumb" aria-hidden="true"><div class="tpl-thumb-page">${unsafeHTML(page)}</div></div>
        <span class="tpl-name">${label}</span>
      </div>`;
  }

  render(): TemplateResult {
    const c = controller;
    const bio = c.docMode === 'biodata';
    const ats = this.ats;
    const score = ats?.score ?? 0;
    if (ats && this.baseline === null) this.baseline = score;
    const photo = c.photoVisible ? c.photoUrl : null;
    const data = bio ? null : parseResume(c.editorValue());
    const delta = ats && this.baseline !== null ? score - this.baseline : 0;
    return html`
      <uwc-stack gap="md">
        ${bio ? '' : html`
          <uwc-stat id="ats-card" label="ATS score" value=${String(score)} caption="out of 100" icon="shield-check"
            delta=${delta ? String(Math.abs(delta)) : ''} trend=${delta < 0 ? 'down' : 'up'} delta-label=${delta ? 'vs. last draft' : ''}
            severity=${score >= 80 ? 'success' : score >= 60 ? 'warning' : 'danger'}></uwc-stat>
          <uwc-card outline title="Checks">
            <uwc-stack gap="sm">
              ${(ats?.checks ?? []).map((k) => html`
                <uwc-flex align="center" gap="sm">
                  <uwc-tag value=${k.ok ? 'Pass' : 'Tip'} severity=${k.ok ? 'success' : 'warning'} size="small"></uwc-tag>
                  <span class="chk-text">${k.text}</span>
                </uwc-flex>`)}
            </uwc-stack>
          </uwc-card>`}

        <uwc-accordion active-index="0">
          <uwc-accordion-panel header="Photo & layout">
            <uwc-stack gap="sm">
              <uwc-flex align="center" gap="sm">
                <div style="flex:1;min-width:0">
              <uwc-fileupload class="photo-up" mode="basic" accept="image/*" choose-label=${c.photoUrl ? 'Replace photo' : 'Upload photo'}
                @uwc-select=${(e: Event) => {
                  const f = (e as CustomEvent<{ files: File[] }>).detail.files?.[0];
                  if (f) c.setPhotoFile(f);
                  queueMicrotask(() => (e.target as HTMLElement & { clear(): void }).clear?.());
                }}></uwc-fileupload>
                </div>
                ${c.photoUrl ? html`<uwc-button variant="secondary" outline icon-only icon="trash" aria-label="Remove photo" title="Remove photo" @uwc-click=${() => c.removePhoto()}></uwc-button>` : ''}
              </uwc-flex>
              <uwc-toggleswitch fluid label="Show photo" ?checked=${c.photoVisible} ?disabled=${!c.photoUrl}
                @uwc-change=${(e: Event) => c.setPhotoVisible((e as CustomEvent<{ checked: boolean }>).detail.checked)}></uwc-toggleswitch>
            </uwc-stack>
          </uwc-accordion-panel>
        </uwc-accordion>

        <span class="insp-label" id="tpl-label">Templates</span>
        <uwc-grid cols="2" gap="sm">
          ${bio
            ? BIODATA_TEMPLATE_OPTIONS.map((o) => this.tile(o.label, renderBiodata(c.bioHtml, o.value, photo), c.currentBio === o.value, () => c.setBiodataTemplate(o.value)))
            : TEMPLATE_OPTIONS.map((o) => this.tile(o.label, renderTemplate(o.value, data!, photo), c.currentTpl === o.value, () => c.setTemplate(o.value)))}
        </uwc-grid>
      </uwc-stack>`;
  }
}

customElements.define('rf-inspector', RfInspector);
