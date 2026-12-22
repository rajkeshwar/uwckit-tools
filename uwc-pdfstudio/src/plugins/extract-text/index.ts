import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BASE_STYLES } from '../../ui/tokens/design-tokens.js';
import { pdfEngine, PDFEngine, PluginRegistry } from '../../core/index.js';
import type { IPlugin, PluginMeta } from '../../core/index.js';
import '../../ui/index.js';
import { icon } from '../../ui/status.js';
import { toolSteps, toolLayout, toolEmpty } from '../../ui/layout.js';


const META: PluginMeta = {
  id: 'extract-text', name: 'Extract → DOCX', icon: 'file-earmark-word', tag: 'uwc-plugin-extract',
  description: 'Extract selectable text from a PDF and export as a Word .docx file.',
  category: 'pdf', order: 5,
};
class ExtractPlugin implements IPlugin { readonly meta = META; }
PluginRegistry.instance.register(new ExtractPlugin());

@customElement('uwc-plugin-extract')
export class UwcPluginExtract extends LitElement {
  static styles = css`
    ${BASE_STYLES}
    :host { display: block; }
    .preview { padding: var(--uwc-space-4); background: var(--uwc-surface-sunken); border-radius: var(--uwc-radius-lg);
      border: 1px solid var(--uwc-border); font-size: var(--ps-text-sm); color: var(--uwc-text-secondary); white-space: pre-wrap;
      max-height: 320px; overflow-y: auto; font-family: var(--uwc-font-mono); line-height: 1.6; }
  `;

  @state() private _file:    File | null = null;
  @state() private _busy    = false;
  @state() private _status  = '';
  @state() private _text    = '';
  @state() private _docxBlob: Blob | null = null;

  render() {
    const step = this._docxBlob ? 2 : this._file ? 1 : 0;
    return html`
      <uwc-stack gap="lg">
        ${toolSteps(step, [['Add file', 'PDF with selectable text'], ['Extract', 'Read the text layer'], ['Save', 'Download .docx']])}
        ${toolLayout(html`
          <ps-file-drop accept=".pdf" label="Drop a PDF to extract text"
            hint="PDF must contain selectable text. For scanned PDFs, use the OCR tool."
            @files-selected="${(e: CustomEvent) => { this._file = (e.detail as File[])[0] ?? null; this._text = ''; this._docxBlob = null; }}"></ps-file-drop>
          ${this._file || this._text ? html`<uwc-message severity="info" icon="lightbulb" text="Works on digital PDFs only. For scanned/image PDFs, use the OCR tool in the AI section."></uwc-message>` : toolEmpty('file-earmark-text', 'Extracted text will appear here', 'Add a PDF above to preview its text before downloading.')}
          ${this._text ? html`<div class="preview">${this._text.slice(0, 1400)}${this._text.length > 1400 ? '\n…(preview truncated)' : ''}</div>` : ''}`,
        html`
          <uwc-card ink title=${this._docxBlob ? 'Text extracted' : 'Ready to extract'} subtitle=${this._file ? this._file.name : 'Add a PDF to begin'}>
            ${this._busy ? html`<ps-progress indeterminate label="Extracting…" status="${this._status}"></ps-progress>` : ''}
            ${!this._busy && this._status ? html`<ps-progress status="${this._status}"></ps-progress>` : ''}
            <uwc-stack gap="sm" slot="footer">
              <uwc-button fluid icon="file-earmark-word" ?disabled="${!this._file || this._busy}" ?loading="${this._busy}" @click="${this._extract}">Extract Text</uwc-button>
              ${this._docxBlob ? html`<uwc-button fluid variant="secondary" icon="download" @click="${this._download}">Download extracted.docx</uwc-button>` : ''}
            </uwc-stack>
          </uwc-card>`)}
      </uwc-stack>
    `;
  }

  private async _extract(): Promise<void> {
    if (!this._file) return;
    this._busy = true; this._text = ''; this._docxBlob = null;
    try {
      const { text } = await pdfEngine.extractText(this._file);
      if (!text.trim()) { this._status = '⚠ No selectable text found. Use the OCR tool instead.'; this._busy = false; return; }
      this._text     = text;
      this._docxBlob = await pdfEngine.textToDocxBlob(text);
      this._status   = `✅ Extracted ${text.length.toLocaleString()} characters`;
    } catch (e) { this._status = `❌ ${(e as Error).message}`; }
    finally { this._busy = false; }
  }
  private _download(): void { if (this._docxBlob) PDFEngine.download(this._docxBlob, 'extracted.docx'); }
}

declare global { interface HTMLElementTagNameMap { 'uwc-plugin-extract': UwcPluginExtract; } }
