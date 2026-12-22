import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

/** `<ps-progress-bar>` — adapter over `<uwc-progressbar>` (hidden until `visible`). */
@customElement('ps-progress-bar')
export class PsProgressBar extends LitElement {
  static styles = css`:host { display: none; margin-top: .75rem; } :host([visible]) { display: block; }`;

  @property({ type: Number }) value = 0;
  @property() message = '';
  @property({ type: Boolean, reflect: true }) visible = false;

  render() {
    return html`<uwc-progressbar size="small" showValue label=${this.message} .value=${this.value} .max=${100}></uwc-progressbar>`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-progress-bar': PsProgressBar; } }
