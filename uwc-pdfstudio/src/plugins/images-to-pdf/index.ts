import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BASE_STYLES } from '../../ui/tokens/design-tokens.js';
import { pdfEngine, PDFEngine, PluginRegistry } from '../../core/index.js';
import type { IPlugin, PluginMeta } from '../../core/index.js';
import '../../ui/index.js';
import { icon } from '../../ui/status.js';
import { toolSteps, toolLayout, toolEmpty } from '../../ui/layout.js';


const META: PluginMeta = {
  id: 'images-to-pdf', name: 'Images → PDF', icon: 'images', tag: 'uwc-plugin-images',
  description: 'Convert JPG, PNG, WebP images into a single PDF document.',
  category: 'pdf', order: 3,
};
class ImagesToPdfPlugin implements IPlugin { readonly meta = META; }
PluginRegistry.instance.register(new ImagesToPdfPlugin());

@customElement('uwc-plugin-images')
export class UwcPluginImages extends LitElement {
  static styles = css`
    ${BASE_STYLES}
    :host { display: block; }
    .meta { color: var(--uwc-text-muted); font-size: var(--ps-text-sm); }
  `;

  @state() private _files:    File[] = [];
  @state() private _busy     = false;
  @state() private _progress = 0;
  @state() private _status   = '';
  @state() private _result:  Blob | null = null;

  render() {
    const n = this._files.length;
    const step = this._result ? 2 : n ? 1 : 0;
    return html`
      <uwc-stack gap="lg">
        ${toolSteps(step, [['Add images', 'JPG, PNG, WebP, GIF'], ['Order', 'Listed order = page order'], ['Convert & save', 'Download PDF']])}
        ${toolLayout(html`
          <ps-file-drop accept="image/*" multiple
            label="Drop images here or" hint="Each image becomes a page, in the listed order"
            @files-selected="${(e: CustomEvent) => { this._files = e.detail; this._result = null; }}"></ps-file-drop>
          ${n ? '' : toolEmpty('images', 'Your images will appear here', 'Add images above, then check the page order here.')}`,
        html`
          <uwc-card ink title=${this._result ? 'PDF created' : 'Ready to convert'}
            subtitle=${this._result ? `${n} page(s) · ${(this._result.size / 1024).toFixed(1)} KB` : n ? `${n} image${n > 1 ? 's' : ''} selected` : 'Add at least one image'}>
            ${this._busy ? html`<ps-progress .value="${this._progress}" .max="${n}" label="Embedding images…" status="${this._status}"></ps-progress>` : ''}
            ${!this._busy && this._status.startsWith('❌') ? html`<ps-progress status="${this._status}"></ps-progress>` : ''}
            <uwc-stack gap="sm" slot="footer">
              <uwc-button fluid icon="images" ?disabled="${n < 1 || this._busy}" ?loading="${this._busy}" @click="${this._convert}">Convert to PDF</uwc-button>
              ${this._result ? html`<uwc-button fluid variant="secondary" icon="download" @click="${this._download}">Download images.pdf</uwc-button>` : ''}
            </uwc-stack>
          </uwc-card>`)}
      </uwc-stack>
    `;
  }

  private async _convert(): Promise<void> {
    this._busy = true; this._result = null; this._progress = 0;
    try {
      this._result = await pdfEngine.imagesToPDF(this._files, (n: number, total: number) => {
        this._progress = n; this._status = `${this._files[n-1]?.name ?? ''} (${n}/${total})`;
      });
    } catch (e) { this._status = `❌ ${(e as Error).message}`; }
    finally { this._busy = false; }
  }
  private _download(): void { if (this._result) PDFEngine.download(this._result, 'images.pdf'); }
}

declare global { interface HTMLElementTagNameMap { 'uwc-plugin-images': UwcPluginImages; } }
