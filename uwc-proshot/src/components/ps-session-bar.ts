import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { engine } from '../core/engine.js';

/**
 * `<ps-session-bar>` — the "Session" film strip under the stage: thumbnails of
 * the photos in this session plus an "Add photo" uploader. State lives in the
 * engine, so every tool panel shows the same strip.
 */
@customElement('ps-session-bar')
export class PsSessionBar extends LitElement {
  static styles = css`
    :host { display: flex; align-items: center; gap: .75rem; padding: .75rem 1rem; box-sizing: border-box; flex: none;
      border-top: 1px solid var(--uwc-border); background: var(--uwc-surface); overflow-x: auto; min-height: 96px; }
    .label { font: 700 .68rem var(--uwc-font-family); letter-spacing: .1em; text-transform: uppercase; color: var(--uwc-text-muted); }
    .film { flex: none; width: 56px; height: 72px; padding: 0; border-radius: var(--uwc-radius-md); border: 2px solid transparent;
      background-color: var(--uwc-surface-sunken); background-size: cover; background-position: center; cursor: pointer; }
    .film[aria-current] { border-color: var(--uwc-color-primary); }
    uwc-fileupload { width: auto; }
    /* Phones: a slim film strip so the stage keeps the screen. */
    @media (max-width: 768px) {
      :host { min-height: 0; padding: .5rem .75rem; gap: .5rem; }
      .label { display: none; }
      .film { width: 40px; height: 52px; }
    }
  `;
  @state() private _n = 0;
  private readonly _chg = () => { this._n++; };
  private readonly _pick = () => { if (this.offsetParent) (this.renderRoot.querySelector('uwc-fileupload') as (HTMLElement & { choose(): void }) | null)?.choose(); };

  connectedCallback(): void {
    super.connectedCallback();
    engine.bus.on('session:change', this._chg); engine.bus.on('session:pick', this._pick);
  }
  disconnectedCallback(): void {
    engine.bus.off('session:change', this._chg); engine.bus.off('session:pick', this._pick);
    super.disconnectedCallback();
  }

  render() {
    const { photos, currentPhoto } = engine.state;
    return html`
      <span class="label">Session</span>
      ${photos.map((ph, i) => html`
        <button type="button" class="film" aria-label=${ph.name} title=${ph.name} ?aria-current=${i === currentPhoto}
          style=${`background-image:url(${ph.thumb})`} @click=${() => engine.selectPhoto(i)}></button>`)}
      <uwc-fileupload mode="basic" accept="image/*" multiple choose-label="Add photo"
        @uwc-select=${(e: CustomEvent<{ files: File[] }>) => { const t = e.target as HTMLElement & { clear(): void }; void engine.addPhotos([...e.detail.files]).then(() => t.clear()); }}></uwc-fileupload>`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-session-bar': PsSessionBar; } }
