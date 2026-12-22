import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { statusLine } from './status.js';

/** `<ps-progress>` — adapter over `<uwc-progressbar>` with a status line. */
@customElement('ps-progress')
export class PsProgress extends LitElement {
  static styles = css`
    :host { display: block; }
    .status { margin-top: .4rem; font-size: .8125rem; color: var(--uwc-text-secondary); }
  `;
  @property({ type: Number }) value = 0;
  @property({ type: Number }) max = 100;
  @property() label = '';
  @property() status = '';
  @property({ type: Boolean, reflect: true }) indeterminate = false;

  render() {
    return html`
      <uwc-progressbar
        label=${this.label}
        mode=${this.indeterminate ? 'indeterminate' : 'determinate'}
        .value=${this.value} .max=${this.max || 100}
        ?showValue=${!this.indeterminate}></uwc-progressbar>
      ${this.status ? html`<div class="status">${statusLine(this.status)}</div>` : ''}`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-progress': PsProgress; } }
