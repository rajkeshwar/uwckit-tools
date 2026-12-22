import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/** `<ps-slider>` — adapter over `<uwc-slider>`. Fires `ps-change` { value }. */
@customElement('ps-slider')
export class PsSlider extends LitElement {
  static styles = css`:host { display: block; margin-bottom: .85rem; } uwc-slider { width: 100%; }`;

  @property() label = '';
  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;
  @property({ type: Number }) value = 50;
  @property({ type: Number }) step = 1;
  @property() unit = '';
  @property({ type: Boolean }) disabled = false;

  render() {
    return html`
      <uwc-slider fluid showValue
        label=${this.label} .min=${this.min} .max=${this.max} .step=${this.step} .value=${this.value}
        valueSuffix=${this.unit} ?disabled=${this.disabled}
        @uwc-change=${(e: CustomEvent<{ value: number }>) => {
          this.value = e.detail.value;
          this.dispatchEvent(new CustomEvent('ps-change', { detail: { value: this.value }, bubbles: true, composed: true }));
        }}></uwc-slider>`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-slider': PsSlider; } }
