import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/** `<ps-toggle>` — adapter over `<uwc-toggleswitch>`. Fires `ps-change` { checked }. */
@customElement('ps-toggle')
export class PsToggle extends LitElement {
  static styles = css`:host { display: block; margin-bottom: .6rem; }`;

  @property() label = '';
  @property({ type: Boolean }) checked = false;
  @property({ type: Boolean }) disabled = false;

  render() {
    return html`
      <uwc-toggleswitch fluid label=${this.label} .checked=${this.checked} ?disabled=${this.disabled}
        @uwc-change=${(e: CustomEvent<{ checked?: boolean; value?: boolean }>) => {
          this.checked = Boolean(e.detail.checked ?? e.detail.value);
          this.dispatchEvent(new CustomEvent('ps-change', { detail: { checked: this.checked }, bubbles: true, composed: true }));
        }}></uwc-toggleswitch>`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-toggle': PsToggle; } }
