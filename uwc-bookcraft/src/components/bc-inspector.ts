// ═══════════════════════════════════════════════════════════════
//  <bc-inspector> — the right-hand settings panel from the design
//  proposal: Page · Theme · Export tabs (uwc-tabs). Light DOM so the
//  global chrome styles apply; delegates every change to the controller.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { MARGIN_OPTIONS, PAPER_OPTIONS, type BookTheme, type EpubEdition, type PaperSize } from '../core/types.js';
import { THEMES, DEFAULT_THEME } from '../styles/themes.js';

const EPUB_EDITIONS: { label: string; value: EpubEdition }[] = [
  { label: 'Dark', value: 'dark' },
  { label: 'Light', value: 'light' },
];

export class BcInspector extends LitElement {
  static properties = {
    theme:    { type: String },
    margin:   { type: String },
    fontSize: { type: String },
    paper:    { type: String },
    tab:      { type: String },
  };

  theme: BookTheme = DEFAULT_THEME;
  margin = '3cm';
  fontSize = '11pt';
  paper: PaperSize = 'a4';
  /** Active tab — set from outside (sidebar nav) or by the user. */
  tab = 'page';

  createRenderRoot(): HTMLElement { return this; }

  render(): TemplateResult {
    const c = controller;
    return html`
      <uwc-tabs variant="card" scrollable .value=${this.tab}
        @uwc-change=${(e: Event) => {
          // Child controls (slider, dropdowns) also fire bubbling uwc-change events; only the tabs themselves switch tab.
          if (e.target !== e.currentTarget) return;
          const v = (e as CustomEvent<{ value: string }>).detail.value; if (v) this.tab = v;
        }}>
        <uwc-tab-panel header="Page" value="page" icon="file-earmark-text">
          <uwc-stack gap="md" class="insp-body">
            <uwc-dropdown fluid label="Paper size" float-label="over" .options=${PAPER_OPTIONS} .value=${this.paper}
              @uwc-change=${(e: Event) => { this.paper = (e as CustomEvent<{ value: PaperSize }>).detail.value; c.setPaper(this.paper); }}></uwc-dropdown>
            <uwc-dropdown fluid label="Margins" float-label="over" .options=${MARGIN_OPTIONS} .value=${this.margin}
              @uwc-change=${(e: Event) => { this.margin = (e as CustomEvent<{ value: string }>).detail.value; c.setMargin(this.margin); }}></uwc-dropdown>
            <uwc-slider fluid label="Font size" show-value value-suffix="pt" min="9" max="16" step="0.5" .value=${parseFloat(this.fontSize)}
              @uwc-change=${(e: Event) => { this.fontSize = `${(e as CustomEvent<{ value: number }>).detail.value}pt`; c.setFontSize(this.fontSize); }}></uwc-slider>
            <uwc-toggleswitch fluid label="Running header" description="Book title at the top of every page" ?checked=${c.runHead}
              @uwc-change=${(e: Event) => c.setRunHead((e as CustomEvent<{ checked: boolean }>).detail.checked)}></uwc-toggleswitch>
            <uwc-toggleswitch fluid label="Page numbers" ?checked=${c.pageNums}
              @uwc-change=${(e: Event) => c.setPageNums((e as CustomEvent<{ checked: boolean }>).detail.checked)}></uwc-toggleswitch>
            <uwc-toggleswitch fluid label="Watermark" description="“DRAFT” across every page" ?checked=${c.wmDraft}
              @uwc-change=${(e: Event) => c.setDraftMark((e as CustomEvent<{ checked: boolean }>).detail.checked)}></uwc-toggleswitch>
          </uwc-stack>
        </uwc-tab-panel>

        <uwc-tab-panel header="Theme" value="theme" icon="palette">
          <uwc-grid cols="2" gap="sm" class="insp-body">
            ${THEMES.map((t) => html`
              <uwc-card interactive ?outline=${this.theme !== t.id} ?ink=${this.theme === t.id}
                title=${t.label} subtitle=${t.subtitle} role="button" tabindex="0"
                aria-pressed=${this.theme === t.id}
                @click=${() => c.setTheme(t.id)}
                @keydown=${(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.setTheme(t.id); } }}></uwc-card>`)}
          </uwc-grid>
          <p class="insp-note">Pages are always white, so printing uses ink only for text, code and diagrams.</p>
        </uwc-tab-panel>

        <uwc-tab-panel header="Export" value="export" icon="box-arrow-up-right">
          <uwc-stack gap="sm" class="insp-body">
            <uwc-message severity="info" .closable=${false}>Everything is generated in your browser — nothing is uploaded.</uwc-message>
            <uwc-button fluid icon="file-earmark-pdf" label="Print to PDF" @uwc-click=${() => c.showPrintTip()}></uwc-button>
            <uwc-button fluid variant="secondary" outline icon="filetype-html" label="Download HTML" @uwc-click=${() => void c.exportAs('html')}></uwc-button>
            <div class="insp-row">
              <span class="insp-row-label">EPUB pages</span>
              <uwc-selectbutton size="small" label="EPUB pages" .options=${EPUB_EDITIONS} .value=${c.epubEdition}
                @uwc-change=${(e: Event) => { e.stopPropagation(); const v = (e as CustomEvent<{ value: EpubEdition }>).detail.value; if (v) { c.setEpubEdition(v); this.requestUpdate(); } }}></uwc-selectbutton>
            </div>
            <uwc-button fluid variant="secondary" outline icon="book" label="Generate EPUB" @uwc-click=${() => void c.exportAs('epub')}></uwc-button>
            <p class="insp-note">Dark suits phones and tablets; choose Light for e-ink readers.</p>
            <uwc-button fluid variant="secondary" outline icon="filetype-md" label="Download Markdown" @uwc-click=${() => void c.exportAs('md')}></uwc-button>
          </uwc-stack>
        </uwc-tab-panel>
      </uwc-tabs>`;
  }
}

customElements.define('bc-inspector', BcInspector);
