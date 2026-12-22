import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { SwatchDef } from '../core/types.js';

/**
 * `<ps-swatch-picker>` — Color swatch selector with optional custom color picker.
 *
 * @fires ps-color-change - CustomEvent<{ color: string }>
 */
@customElement('ps-swatch-picker')
export class PsSwatchPicker extends LitElement {
  @property({ type: Array }) swatches: SwatchDef[] = [];
  @property() value = '#ffffff';
  @property({ type: Boolean }) showCustom = false;

  static styles = css`
    :host { display: block; }
    .swatches { display: flex; gap: .45rem; flex-wrap: wrap; align-items: center; }
    .swatch {
      all: unset; box-sizing: border-box; width: 26px; height: 26px; border-radius: 50%; cursor: pointer;
      border: 2px solid var(--uwc-surface); box-shadow: 0 0 0 1px var(--uwc-border);
      transition: transform .15s, box-shadow .15s;
    }
    .swatch:hover { transform: scale(1.12); }
    .swatch:focus-visible { outline: 2px solid var(--uwc-color-primary); outline-offset: 2px; }
    .swatch.active { box-shadow: 0 0 0 2px var(--uwc-color-primary); }
    uwc-colorpicker { --uwc-colorpicker-swatch-size: 26px; --uwc-colorpicker-swatch-radius: 50%; }
    .swatch.transp { background-image: repeating-conic-gradient(#c9ccd9 0% 25%, #fff 0% 50%); background-size: 10px 10px; }
  `;

  render() {
    return html`
      <div class="swatches" role="group" aria-label="Colour">
        ${this.swatches.map(sw => html`
          <button type="button"
            class="swatch ${sw.transparent ? 'transp' : ''} ${this.value === sw.color ? 'active' : ''}"
            style=${sw.transparent ? '' : `background:${sw.color}`}
            title=${sw.label ?? sw.color} aria-label=${sw.label ?? sw.color}
            aria-pressed=${this.value === sw.color}
            @click=${() => this._select(sw.color)}></button>
        `)}
        ${this.showCustom ? html`
          <uwc-colorpicker format="hex" .value=${/^#/.test(this.value) ? this.value : '#ffffff'}
            @uwc-change=${(e: CustomEvent<{ value: string }>) => { this.value = e.detail.value; this._emit(e.detail.value); }}></uwc-colorpicker>
        ` : ''}
      </div>
    `;
  }

  private _select(color: string) {
    this.value = color;
    this._emit(color);
  }

  private _emit(color: string) {
    this.dispatchEvent(new CustomEvent('ps-color-change', { detail: { color }, bubbles: true, composed: true }));
  }
}

declare global {
  interface HTMLElementTagNameMap { 'ps-swatch-picker': PsSwatchPicker; }
}
