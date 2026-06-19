// ═══════════════════════════════════════════════════════════════
//  <bc-page-settings> — margin + font-size dropdowns shown in the
//  desktop theme overlay. Renders in light DOM so the global chrome
//  styles apply. Delegates changes to the AppController.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { MARGIN_OPTIONS, FONTSIZE_OPTIONS } from '../core/types.js';
import { controller } from '../core/controller.js';

interface UwcDropdown extends HTMLElement {
  options: { label: string; value: string }[];
  value: string;
}

export class BcPageSettings extends LitElement {
  static properties = {
    margin:   { type: String },
    fontSize: { type: String },
  };

  margin = '2.4cm';
  fontSize = '11.5pt';

  createRenderRoot(): HTMLElement { return this; }

  private syncDropdowns(): void {
    const m = this.querySelector('#sel-margin-dd') as UwcDropdown | null;
    const f = this.querySelector('#sel-fs-dd') as UwcDropdown | null;
    if (m) { m.options = MARGIN_OPTIONS;   m.value = this.margin; }
    if (f) { f.options = FONTSIZE_OPTIONS; f.value = this.fontSize; }
  }

  firstUpdated(): void { this.syncDropdowns(); }
  updated(): void { this.syncDropdowns(); }

  private onMargin(e: Event): void {
    this.margin = (e as CustomEvent<{ value: string }>).detail.value;
    controller.setMargin(this.margin);
  }

  private onFontSize(e: Event): void {
    this.fontSize = (e as CustomEvent<{ value: string }>).detail.value;
    controller.setFontSize(this.fontSize);
  }

  render(): TemplateResult {
    return html`
      <div class="settings-row">
        <label>Margin</label>
        <uwc-dropdown size="sm" id="sel-margin-dd"
          @uwc-change=${(e: Event) => this.onMargin(e)}></uwc-dropdown>
      </div>
      <div class="settings-row">
        <label>Font Size</label>
        <uwc-dropdown size="sm" id="sel-fs-dd"
          @uwc-change=${(e: Event) => this.onFontSize(e)}></uwc-dropdown>
      </div>
    `;
  }
}

customElements.define('bc-page-settings', BcPageSettings);
