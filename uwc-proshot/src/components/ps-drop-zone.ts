import { LitElement, html, css } from 'lit';
import { customElement, property, state, query } from 'lit/decorators.js';

interface UploadEl extends HTMLElement { clear(): void; }

/**
 * `<ps-drop-zone>` — single-image picker built from `<uwc-fileupload>` plus a
 * Lumen preview row once a file is loaded.
 *
 * @fires ps-file-selected  CustomEvent<{ file: File }>
 * @fires ps-file-removed
 * Public: `setPreview(name, url)` (image arrives from another tool) and `reset()`.
 */
@customElement('ps-drop-zone')
export class PsDropZone extends LitElement {
  static styles = css`
    :host { display: block; }
    [hidden] { display: none !important; }
    uwc-fileupload { display: block; }
    .preview {
      display: flex; align-items: center; gap: .75rem; padding: .6rem .75rem;
      background: var(--uwc-surface); border: 1px solid var(--uwc-border); border-radius: var(--uwc-radius-lg);
    }
    img { width: 52px; height: 52px; object-fit: cover; border-radius: var(--uwc-radius-md); flex-shrink: 0; background: var(--uwc-surface-sunken); }
    .info { flex: 1; min-width: 0; }
    .name { font-weight: 600; font-size: .85rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  `;

  @property() icon = '';
  @property() label = 'Drop file here';
  @property() hint = 'or click to browse';
  @property() accept = 'image/*';

  @state() private _previewUrl = '';
  @state() private _fileName = '';
  @query('uwc-fileupload') private _up!: UploadEl;

  render() {
    const hasFile = Boolean(this._previewUrl);
    return html`
      <uwc-fileupload ?hidden=${hasFile} accept=${this.accept} customUpload
        .showUploadButton=${false} .showCancelButton=${false}
        dropLabel=${this.label} hint=${this.hint}
        @uwc-select=${this._onSelect}></uwc-fileupload>

      <div class="preview" ?hidden=${!hasFile}>
        <img src=${this._previewUrl} alt="">
        <div class="info">
          <div class="name">${this._fileName}</div>
          <uwc-tag value="Ready to process" severity="success" icon="check2" size="small" rounded></uwc-tag>
        </div>
        <uwc-button size="small" variant="secondary" outline icon="x-lg" label="Remove" @click=${this._onRemove}></uwc-button>
      </div>`;
  }

  /** Called when an image arrives via the event bus (e.g. "Send to Enhance"). */
  setPreview(name: string, url: string): void {
    this._revoke();
    this._fileName = name;
    this._previewUrl = url;
  }

  reset(): void {
    this._revoke();
    this._previewUrl = '';
    this._fileName = '';
    this._up?.clear();
  }

  disconnectedCallback(): void { super.disconnectedCallback(); this._revoke(); }

  private _onSelect = (e: Event): void => {
    const file = (e as CustomEvent<{ files: File[] }>).detail.files?.[0];
    if (!file) return;
    this._revoke();
    this._previewUrl = URL.createObjectURL(file);
    this._fileName = file.name;
    this.dispatchEvent(new CustomEvent('ps-file-selected', { detail: { file }, bubbles: true, composed: true }));
  };

  private _onRemove(): void {
    this.reset();
    this.dispatchEvent(new CustomEvent('ps-file-removed', { bubbles: true, composed: true }));
  }

  private _revoke(): void {
    if (this._previewUrl.startsWith('blob:')) URL.revokeObjectURL(this._previewUrl);
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-drop-zone': PsDropZone; } }
