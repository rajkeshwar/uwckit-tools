import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { PillDef } from '../core/types.js';

/** `<ps-preset-pills>` — a wrapping group of `<uwc-button>`s. Fires `ps-select` { id }. */
@customElement('ps-preset-pills')
export class PsPresetPills extends LitElement {
  static styles = css`:host { display: block; } .row { display: flex; flex-wrap: wrap; gap: .4rem; }`;

  @property({ type: Array }) pills: PillDef[] = [];
  @property() value = '';

  render() {
    return html`<div class="row" role="group">
      ${this.pills.map((p) => html`
        <uwc-button size="small" rounded
          variant=${this.value === p.id ? 'primary' : 'secondary'} ?soft=${this.value === p.id} ?outline=${this.value !== p.id}
          label=${p.label} icon=${p.icon ?? ''} aria-pressed=${this.value === p.id}
          @click=${() => this.dispatchEvent(new CustomEvent('ps-select', { detail: { id: p.id }, bubbles: true, composed: true }))}></uwc-button>`)}
    </div>`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-preset-pills': PsPresetPills; } }
