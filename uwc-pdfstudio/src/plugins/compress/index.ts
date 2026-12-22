import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BASE_STYLES } from '../../ui/tokens/design-tokens.js';
import { pdfEngine, PDFEngine, PluginRegistry } from '../../core/index.js';
import type { IPlugin, PluginMeta } from '../../core/index.js';
import '../../ui/index.js';
import { icon } from '../../ui/status.js';

const META: PluginMeta = {
  id: 'compress', name: 'Compress PDF', icon: 'file-zip', tag: 'uwc-plugin-compress',
  description: 'Reduce PDF file size by re-rendering pages at lower resolution.',
  category: 'pdf', order: 3,
};
class CompressPlugin implements IPlugin { readonly meta = META; }
PluginRegistry.instance.register(new CompressPlugin());

@customElement('uwc-plugin-compress')
export class UwcPluginCompress extends LitElement {
  static styles = css`
    ${BASE_STYLES}
    :host { display: block; }
    .form-area { max-width: 600px; }
    .drop-wrap { max-width: 600px; }
    .slider-section { margin-top: var(--uwc-space-5); max-width: 600px; display: flex; flex-direction: column; gap: var(--uwc-space-4); }
    .slider-row { display: flex; flex-direction: column; gap: var(--uwc-space-1); }
    .slider-label { display: flex; justify-content: space-between; font-size: var(--ps-text-sm); font-weight: var(--ps-weight-medium); color: var(--uwc-text-secondary); }
    .slider-val   { color: var(--uwc-color-primary); font-weight: var(--ps-weight-semibold); }
    input[type=range] { width: 100%; accent-color: var(--uwc-color-primary); }
    .info-hint { margin-top: var(--uwc-space-2); padding: var(--uwc-space-2) var(--uwc-space-3); background: var(--ps-primary-soft); border-radius: var(--uwc-radius-md); font-size: var(--ps-text-xs); color: var(--uwc-text-secondary); }
    .actions { margin-top: var(--uwc-space-5); display: flex; gap: var(--uwc-space-3); flex-wrap: wrap; }
    .result  { margin-top: var(--uwc-space-4); padding: var(--uwc-space-4); max-width: 600px; background: var(--uwc-surface-sunken); border-radius: var(--uwc-radius-lg); border: 1px solid var(--uwc-border); }
    .stat-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--uwc-space-3); margin-top: var(--uwc-space-3); }
    .stat     { text-align: center; padding: var(--uwc-space-3); background: var(--uwc-surface); border-radius: var(--uwc-radius-md); }
    .stat-val { font-size: var(--ps-text-lg); font-weight: var(--ps-weight-bold); color: var(--uwc-color-primary); }
    .stat-lbl { font-size: var(--ps-text-xs); color: var(--uwc-text-muted); margin-top: 2px; }
    uwc-progress { margin-top: var(--uwc-space-4); max-width: 600px; display: block; }
  `;

  @state() private _file:    File | null = null;
  @state() private _scale    = 0.8;
  @state() private _quality  = 55;
  @state() private _busy     = false;
  @state() private _progress = 0;
  @state() private _total    = 0;
  @state() private _status   = '';
  @state() private _result:  { blob: Blob; originalSize: number; compressedSize: number; ratio: number } | null = null;

  render() {
    const saving = Math.round((this._result?.ratio ?? 0) * 100);
    return html`
      <div class="drop-wrap">
        <ps-file-drop accept=".pdf" label="Drop a PDF to compress"
          @files-selected="${(e: CustomEvent) => { this._file = (e.detail as File[])[0] ?? null; this._result = null; }}">
        </ps-file-drop>
      </div>

      <div class="slider-section">
        <div class="slider-row">
          <uwc-slider fluid min="0.3" max="1.5" step="0.1" .value="${this._scale}" label="Render scale"
            @uwc-change="${(e: CustomEvent) => this._scale = e.detail.value}"></uwc-slider>
          <div class="info-hint">Lower scale = smaller file. Best for image-heavy PDFs. Text becomes rasterized.</div>
        </div>
        <div class="slider-row">
          <uwc-slider fluid min="10" max="90" step="5" .value="${this._quality}" label="JPEG quality"
            @uwc-change="${(e: CustomEvent) => this._quality = e.detail.value}"></uwc-slider>
        </div>
      </div>

      ${this._busy ? html`<ps-progress .value="${this._progress}" .max="${this._total}" label="Compressing…" status="${this._status}"></ps-progress>` : ''}

      ${this._result ? html`
        <div class="result">
          <div style="font-weight:var(--ps-weight-semibold);color:var(--uwc-color-success)">${icon('check-circle-fill','success')} Compressed — saved ${saving}%</div>
          <div class="stat-row">
            <div class="stat"><div class="stat-val">${(this._result.originalSize/1024).toFixed(0)} KB</div><div class="stat-lbl">Original</div></div>
            <div class="stat"><div class="stat-val">${(this._result.compressedSize/1024).toFixed(0)} KB</div><div class="stat-lbl">Compressed</div></div>
            <div class="stat"><div class="stat-val" style="color:var(--uwc-color-success)">${saving}%</div><div class="stat-lbl">Saved</div></div>
          </div>
        </div>` : ''}

      <div class="actions">
        <uwc-button variant="primary" ?disabled="${!this._file || this._busy}" ?loading="${this._busy}" @click="${this._compress}" icon="file-zip">
          Compress PDF
        </uwc-button>
        ${this._result ? html`
          <uwc-button variant="secondary" @click="${this._download}" icon="download">
            Download compressed.pdf
          </uwc-button>` : ''}
      </div>
    `;
  }

  private async _compress(): Promise<void> {
    if (!this._file) return;
    this._busy = true; this._result = null; this._progress = 0;
    try {
      this._result = await pdfEngine.compress(
        this._file,
        { scale: this._scale, quality: this._quality / 100 },
        (n: number, total: number) => { this._progress = n; this._total = total; this._status = `Page ${n}/${total}`; }
      );
    } catch (e) { this._status = `❌ ${(e as Error).message}`; }
    finally { this._busy = false; }
  }
  private _download(): void { if (this._result) PDFEngine.download(this._result.blob, 'compressed.pdf'); }
}

declare global { interface HTMLElementTagNameMap { 'uwc-plugin-compress': UwcPluginCompress; } }
