// ═══════════════════════════════════════════════════════════════
//  <bc-inspector> — the right-hand settings panel from the design
//  proposal: Page · Theme · Export tabs (uwc-tabs). Light DOM so the
//  global chrome styles apply; delegates every change to the controller.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { MARGIN_OPTIONS, FONTSIZE_OPTIONS, type BookTheme } from '../core/types.js';

const THEMES: { id: BookTheme; title: string; subtitle: string }[] = [
  { id: 'classic',     title: 'Classic',       subtitle: 'Serif · warm' },
  { id: 'handwritten', title: 'Handwritten',   subtitle: 'Script · personal' },
  { id: 'modern',      title: 'Modern Clean',  subtitle: 'Sans · crisp' },
  { id: 'academic',    title: 'Dark Academic', subtitle: 'Dark · scholarly' },
];

export class BcInspector extends LitElement {
  static properties = {
    theme:    { type: String },
    margin:   { type: String },
    fontSize: { type: String },
  };

  theme: BookTheme = 'classic';
  margin = '2.4cm';
  fontSize = '11.5pt';

  createRenderRoot(): HTMLElement { return this; }

  render(): TemplateResult {
    const c = controller;
    return html`
      <uwc-tabs variant="card" value="page" scrollable>
        <uwc-tab-panel header="Page" value="page" icon="file-earmark-text">
          <uwc-stack gap="md" class="insp-body">
            <uwc-dropdown fluid label="Margin" float-label="over" .options=${MARGIN_OPTIONS} .value=${this.margin}
              @uwc-change=${(e: Event) => { this.margin = (e as CustomEvent<{ value: string }>).detail.value; c.setMargin(this.margin); }}></uwc-dropdown>
            <uwc-dropdown fluid label="Font size" float-label="over" .options=${FONTSIZE_OPTIONS} .value=${this.fontSize}
              @uwc-change=${(e: Event) => { this.fontSize = (e as CustomEvent<{ value: string }>).detail.value; c.setFontSize(this.fontSize); }}></uwc-dropdown>
            <uwc-button fluid variant="secondary" outline icon="image-fill" label="Page header image…"
              @uwc-click=${() => c.openModal('header-modal')}></uwc-button>
            <uwc-button fluid variant="secondary" outline icon="droplet-fill" label="Watermark image…"
              @uwc-click=${() => c.openModal('watermark-modal')}></uwc-button>
          </uwc-stack>
        </uwc-tab-panel>

        <uwc-tab-panel header="Theme" value="theme" icon="palette">
          <uwc-grid cols="2" gap="sm" class="insp-body">
            ${THEMES.map((t) => html`
              <uwc-card interactive ?outline=${this.theme !== t.id} ?ink=${this.theme === t.id}
                title=${t.title} subtitle=${t.subtitle} role="button" tabindex="0"
                aria-pressed=${this.theme === t.id}
                @click=${() => c.setTheme(t.id)}
                @keydown=${(e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.setTheme(t.id); } }}></uwc-card>`)}
          </uwc-grid>
        </uwc-tab-panel>

        <uwc-tab-panel header="Export" value="export" icon="box-arrow-up-right">
          <uwc-stack gap="sm" class="insp-body">
            <uwc-message severity="info" .closable=${false}>Everything is generated in your browser — nothing is uploaded.</uwc-message>
            <uwc-button fluid icon="file-earmark-pdf" label="Print to PDF" @uwc-click=${() => c.showPrintTip()}></uwc-button>
            <uwc-button fluid variant="secondary" outline icon="filetype-html" label="Download HTML" @uwc-click=${() => void c.exportAs('html')}></uwc-button>
            <uwc-button fluid variant="secondary" outline icon="book" label="Generate EPUB" @uwc-click=${() => void c.exportAs('epub')}></uwc-button>
            <uwc-button fluid variant="secondary" outline icon="filetype-md" label="Download Markdown" @uwc-click=${() => void c.exportAs('md')}></uwc-button>
          </uwc-stack>
        </uwc-tab-panel>
      </uwc-tabs>`;
  }
}

customElements.define('bc-inspector', BcInspector);
