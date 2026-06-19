// ═══════════════════════════════════════════════════════════════
//  <rf-dialogs> — uwc-dialog overlays. Currently the print tip shown
//  before opening the browser print dialog for PDF export. Light DOM.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';

export class RfDialogs extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  render(): TemplateResult {
    const c = controller;
    return html`
      <uwc-dialog id="print-tip-modal" header="Before you print — one quick step" width="440px">
        <ul class="print-tip-steps">
          <li><span class="snum">1</span>When the print dialog opens, click <code>More settings</code></li>
          <li><span class="snum">2</span>Uncheck <code>Headers and footers</code> to remove URLs &amp; page info</li>
          <li><span class="snum">3</span>Set <code>Margins</code> to <code>None</code> for clean edge-to-edge output</li>
          <li><span class="snum">4</span>Choose <code>Save as PDF</code> — done!</li>
        </ul>
        <div slot="footer" class="print-tip-actions">
          <uwc-button variant="secondary" label="Cancel"
            @click=${() => c.closeModal('print-tip-modal')}></uwc-button>
          <uwc-button variant="success" label="Open Print Dialog" icon="printer" icon-pos="left"
            @click=${() => { c.closeModal('print-tip-modal'); c.doPrint(); }}></uwc-button>
        </div>
      </uwc-dialog>
    `;
  }
}

customElements.define('rf-dialogs', RfDialogs);
