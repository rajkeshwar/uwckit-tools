import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BASE_STYLES } from '../../ui/tokens/design-tokens.js';
import { pdfEngine, PDFEngine, PluginRegistry } from '../../core/index.js';
import type { IPlugin, PluginMeta } from '../../core/index.js';
import '../../ui/index.js';
import { icon } from '../../ui/status.js';
import { toolSteps, toolLayout, toolEmpty } from '../../ui/layout.js';


const META: PluginMeta = {
  id: 'compress', name: 'Compress PDF', icon: 'file-zip', tag: 'uwc-plugin-compress',
  description: 'Reduce PDF file size by re-rendering pages at lower resolution.',
  category: 'pdf', order: 2,
};
class CompressPlugin implements IPlugin { readonly meta = META; }
PluginRegistry.instance.register(new CompressPlugin());

@customElement('uwc-plugin-compress')
export class UwcPluginCompress extends LitElement {
  static styles = css`
    ${BASE_STYLES}
    :host { display: block; }
    .hint { color: var(--uwc-text-secondary); font-size: var(--ps-text-xs); }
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
    const step = this._result ? 2 : this._file ? 1 : 0;
    return html`
      <uwc-stack gap="lg">
        ${toolSteps(step, [['Add file', 'One PDF'], ['Tune', 'Scale & quality'], ['Compress & save', 'Download result']])}
        ${toolLayout(html`
          <ps-file-drop accept=".pdf" label="Drop a PDF to compress"
            @files-selected="${(e: CustomEvent) => { this._file = (e.detail as File[])[0] ?? null; this._result = null; }}"></ps-file-drop>
          ${this._result ? html`
            <uwc-grid cols="3" gap="md">
              <uwc-stat label="Original" value="${(this._result.originalSize / 1024).toFixed(0)} KB"></uwc-stat>
              <uwc-stat label="Compressed" value="${(this._result.compressedSize / 1024).toFixed(0)} KB"></uwc-stat>
              <uwc-stat label="Saved" value="${saving}%" severity="success" icon="arrow-down-circle"></uwc-stat>
            </uwc-grid>` : this._file ? '' : toolEmpty('file-earmark-arrow-down', 'Your PDF will appear here', 'Add a file above to see its size and how much you can save.')}`,
        html`
          <uwc-card ink title=${this._result ? `Saved ${saving}%` : 'Ready to compress'} subtitle=${this._file ? this._file.name : 'Add a PDF to begin'}>
            ${this._busy ? html`<ps-progress .value="${this._progress}" .max="${this._total}" label="Compressing…" status="${this._status}"></ps-progress>` : ''}
            ${!this._busy && this._status.startsWith('❌') ? html`<ps-progress status="${this._status}"></ps-progress>` : ''}
            <uwc-stack gap="sm" slot="footer">
              <uwc-button fluid icon="file-zip" ?disabled="${!this._file || this._busy}" ?loading="${this._busy}" @click="${this._compress}">Compress PDF</uwc-button>
              ${this._result ? html`<uwc-button fluid variant="secondary" icon="download" @click="${this._download}">Download compressed.pdf</uwc-button>` : ''}
            </uwc-stack>
          </uwc-card>
          <uwc-card outline title="Options">
            <uwc-stack gap="md">
              <uwc-slider fluid min="0.3" max="1.5" step="0.1" .value="${this._scale}" label="Render scale" show-value
                @uwc-change="${(e: CustomEvent) => this._scale = e.detail.value}"></uwc-slider>
              <span class="hint">Lower scale = smaller file. Best for image-heavy PDFs. Text becomes rasterized.</span>
              <uwc-slider fluid min="10" max="90" step="5" .value="${this._quality}" label="JPEG quality" show-value value-suffix="%"
                @uwc-change="${(e: CustomEvent) => this._quality = e.detail.value}"></uwc-slider>
            </uwc-stack>
          </uwc-card>`)}
      </uwc-stack>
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
