import { LitElement, html, css } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';

/**
 * `<ps-file-drop>` — adapter over `<uwc-fileupload>` (Lumen drop-zone).
 * Keeps the plugins' tiny contract: `accept`, `multiple`, `label`, `hint`
 * and a `files-selected` event whose detail is the current `File[]`.
 */
@customElement('ps-file-drop')
export class PsFileDrop extends LitElement {
  static styles = css`:host { display: block; } uwc-fileupload { display: block; width: 100%; }`;

  @property() accept = '';
  @property({ type: Boolean }) multiple = false;
  @property() label = 'Drop files here or';
  @property() hint = '';

  @query('uwc-fileupload') private _up!: HTMLElement & { files: File[]; clear(): void };

  private _emit = () => {
    // Read after the component has updated its own list.
    queueMicrotask(() => {
      let files = [...(this._up?.files ?? [])];
      if (!this.multiple && files.length > 1) files = files.slice(-1);
      this.dispatchEvent(new CustomEvent('files-selected', { detail: files, bubbles: true, composed: true }));
    });
  };

  render() {
    return html`
      <uwc-fileupload
        accept=${this.accept}
        ?multiple=${this.multiple}
        customUpload
        .showUploadButton=${false}
        .showCancelButton=${false}
        dropLabel=${this.label}
        hint=${this.hint}
        @uwc-select=${this._emit}
        @uwc-remove=${this._emit}
        @uwc-clear=${this._emit}></uwc-fileupload>`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-file-drop': PsFileDrop; } }
