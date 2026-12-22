import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

interface DialogEl extends HTMLElement { show(): void; hide(): void; }

/** `<ps-loader-overlay>` — blocking model-download progress shown in a `<uwc-dialog>`. */
@customElement('ps-loader-overlay')
export class PsLoaderOverlay extends LitElement {
  static styles = css`.body { display: grid; gap: .75rem; } .sub { color: var(--uwc-text-secondary); font-size: .85rem; }`;

  @property({ type: Boolean, reflect: true }) visible = false;
  @property() title = 'Loading AI Model';
  @property() desc = 'Please wait…';
  @property() sub = 'Initialising…';
  @property({ type: Number }) progress = 0;

  protected updated(): void {
    const dlg = this.renderRoot.querySelector('uwc-dialog') as DialogEl | null;
    if (!dlg) return;
    if (this.visible) dlg.show(); else dlg.hide();
  }

  render() {
    return html`
      <uwc-dialog header=${this.title} description=${this.desc} icon="cpu" .closable=${false}
        .closeOnEscape=${false} .closeOnOutsideClick=${false} width="min(420px, 94vw)">
        <div class="body">
          <uwc-progressbar showValue .value=${this.progress} .max=${100}></uwc-progressbar>
          <div class="sub">${this.sub}</div>
        </div>
      </uwc-dialog>`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-loader-overlay': PsLoaderOverlay; } }
