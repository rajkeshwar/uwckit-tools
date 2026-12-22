// ═══════════════════════════════════════════════════════════════
// FILE: src/plugins/merge/index.ts
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { BASE_STYLES } from '../../ui/tokens/design-tokens.js';
import { pdfEngine, PDFEngine, PluginRegistry } from '../../core/index.js';
import type { IPlugin, PluginMeta } from '../../core/index.js';
import '../../ui/index.js';
import { icon } from '../../ui/status.js';
import { toolSteps, toolLayout, toolEmpty } from '../../ui/layout.js';


const META: PluginMeta = {
  id: 'merge', name: 'Merge PDFs', icon: 'layers', tag: 'uwc-plugin-merge',
  description: 'Combine multiple PDF files into one document.',
  category: 'pdf', order: 1,
};
class MergePlugin implements IPlugin { readonly meta = META; }
PluginRegistry.instance.register(new MergePlugin());

@customElement('uwc-plugin-merge')
export class UwcPluginMerge extends LitElement {
  static styles = css`
    ${BASE_STYLES}
    :host { display: block; }
    .meta { color: var(--uwc-text-muted); font-size: var(--ps-text-sm); }
    .row { display: flex; align-items: center; gap: .75rem; padding: .55rem .75rem; border: 1px solid var(--uwc-border); border-radius: var(--uwc-radius-md); background: var(--uwc-surface); }
    .row .grow { flex: 1; min-width: 0; }
    .row b { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: var(--ps-text-base); }
    .thumb { width: 44px; height: 58px; border-radius: 4px; background: #fff; border: 1px solid var(--uwc-border); display: grid; place-items: center; color: var(--uwc-color-danger); flex: none; }
    .grip { color: var(--uwc-text-muted); cursor: grab; display: inline-flex; border-radius: 4px; }
    .grip:focus-visible { outline: 2px solid var(--uwc-color-primary); }
    .row.over { border-color: var(--uwc-color-primary); box-shadow: 0 0 0 1px var(--uwc-color-primary); }
  `;

  @state() private _files:    File[] = [];
  @state() private _busy     = false;
  @state() private _progress = 0;
  @state() private _status   = '';
  @state() private _name = 'merged.pdf';
  @state() private _bookmarks = true;
  @state() private _keepMeta = false;
  @state() private _pages = new Map<File, number>();
  @state() private _drag = -1;
  @state() private _over = -1;
  @state() private _result:  { blob: Blob; pageCount: number } | null = null;

  private _mb(bytes: number): string { return bytes < 1048576 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1048576).toFixed(1)} MB`; }

  private async _add(files: File[]): Promise<void> {
    this._files = files; this._result = null;
    // Count pages in the background so the list can show "24 pages · 3.2 MB".
    for (const f of files) {
      if (this._pages.has(f)) continue;
      try { const n = await pdfEngine.pageCount(f); this._pages = new Map(this._pages).set(f, n); } catch { /* unreadable: size only */ }
    }
  }

  private _remove(i: number): void { this._files = this._files.filter((_, k) => k !== i); this._result = null; }

  private _drop(to: number): void {
    const from = this._drag; this._drag = -1; this._over = -1;
    if (from < 0 || from === to) return;
    const a = [...this._files]; const [m] = a.splice(from, 1); a.splice(to, 0, m!);
    this._files = a; this._result = null;
  }

  private _gripKey(e: KeyboardEvent, i: number): void {
    if (e.key === 'ArrowUp') { e.preventDefault(); this._move(i, -1); }
    if (e.key === 'ArrowDown') { e.preventDefault(); this._move(i, 1); }
  }

  render() {
    const n = this._files.length;
    const step = this._result ? 2 : n ? 1 : 0;
    const pages = this._files.reduce((t, f) => t + (this._pages.get(f) ?? 0), 0);
    const bytes = this._files.reduce((t, f) => t + f.size, 0);
    const known = n > 0 && this._files.every((f) => this._pages.has(f));
    const summary = `${n} file${n === 1 ? '' : 's'}${known ? ` · ${pages} pages` : ''}`;
    return html`
      <uwc-stack gap="lg">
        ${toolSteps(step, [['Add files', 'PDF, up to 50 MB each'], ['Arrange', 'Drag to reorder'], ['Merge & save', 'Download result']])}
        ${toolLayout(html`
          <ps-file-drop accept=".pdf" multiple
            label="Drop PDFs here or" hint="PDF files · processed locally"
            @files-selected="${(e: CustomEvent) => { void this._add(e.detail); }}"></ps-file-drop>
          ${n ? html`
            <uwc-card outline title="Merge order" subtitle=${summary}>
              <uwc-stack gap="sm">
                ${this._files.map((f, i) => html`
                  <div class="row ${this._over === i && this._drag !== i ? 'over' : ''}" draggable="true"
                    @dragstart=${(e: DragEvent) => { this._drag = i; e.dataTransfer?.setData('text/plain', String(i)); }}
                    @dragover=${(e: DragEvent) => { e.preventDefault(); this._over = i; }}
                    @drop=${(e: DragEvent) => { e.preventDefault(); this._drop(i); }}
                    @dragend=${() => { this._drag = -1; this._over = -1; }}>
                    <span class="grip" tabindex="0" role="button" aria-label=${`Reorder ${f.name} — use arrow keys`}
                      @keydown=${(e: KeyboardEvent) => this._gripKey(e, i)}><uwc-icon name="grip-vertical"></uwc-icon></span>
                    <div class="thumb"><uwc-icon name="file-earmark-pdf" size="1.3rem"></uwc-icon></div>
                    <div class="grow"><b>${f.name}</b><span class="meta">${this._pages.has(f) ? `${this._pages.get(f)} pages · ` : ''}${this._mb(f.size)}</span></div>
                    <uwc-tag value=${String(i + 1)} severity="primary" rounded></uwc-tag>
                    <uwc-button variant="secondary" text icon-only size="small" icon="x-lg" ariaLabel=${`Remove ${f.name}`} @click=${() => this._remove(i)}></uwc-button>
                  </div>`)}
              </uwc-stack>
            </uwc-card>` : toolEmpty('files', 'Your PDFs will appear here', 'Add two or more files above, then drag to set the merge order.')}`,
        html`
          <uwc-card ink title=${this._result ? 'Merge complete' : 'Ready to merge'}
            subtitle=${this._result ? `${this._result.pageCount} pages · ${this._mb(this._result.blob.size)}` : n ? `${known ? `${pages} pages · ` : ''}≈ ${this._mb(bytes)}` : 'Add at least one PDF'}>
            ${this._busy ? html`<uwc-progressbar .value=${Math.round((this._progress / Math.max(n, 1)) * 100)} label="Processing" show-value size="small"></uwc-progressbar>` : ''}
            ${!this._busy && this._status.startsWith('❌') ? html`<ps-progress status="${this._status}"></ps-progress>` : ''}
            <uwc-stack gap="sm" slot="footer">
              <uwc-button fluid icon="layers" ?disabled="${n < 1 || this._busy}" ?loading="${this._busy}" @click="${this._merge}">Merge ${n ? `${n} file${n > 1 ? 's' : ''}` : ''}</uwc-button>
              ${this._result ? html`<uwc-button fluid variant="secondary" icon="download" @click="${this._download}">Download ${this._name}</uwc-button>` : ''}
            </uwc-stack>
          </uwc-card>
          <uwc-card outline title="Options">
            <uwc-stack gap="md">
              <uwc-inputtext fluid label="Output name" float-label="over" .value=${this._name}
                @uwc-input=${(e: CustomEvent) => { this._name = String(e.detail?.value ?? '') || 'merged.pdf'; }}></uwc-inputtext>
              <uwc-toggleswitch fluid label="Add bookmarks" description="One bookmark per source file" ?checked=${this._bookmarks}
                @uwc-change=${(e: CustomEvent) => { this._bookmarks = !!e.detail?.checked; }}></uwc-toggleswitch>
              <uwc-toggleswitch fluid label="Keep metadata" description="Title and author from the first file" ?checked=${this._keepMeta}
                @uwc-change=${(e: CustomEvent) => { this._keepMeta = !!e.detail?.checked; }}></uwc-toggleswitch>
            </uwc-stack>
          </uwc-card>`)}
      </uwc-stack>
    `;
  }

  private _move(i: number, d: number): void {
    const a = [...this._files]; const j = i + d;
    if (j < 0 || j >= a.length) return;
    const t = a[i]!; a[i] = a[j]!; a[j] = t; this._files = a; this._result = null;
  }

  private async _merge(): Promise<void> {
    this._busy = true; this._result = null; this._progress = 0;
    try {
      this._result = await pdfEngine.merge(this._files, (n: number, total: number) => {
        this._progress = n; this._status = `Processing ${n}/${total}: ${this._files[n-1]?.name ?? ''}`;
      }, { bookmarks: this._bookmarks, keepMetadata: this._keepMeta });
    } catch (e) { this._status = `❌ ${(e as Error).message}`; }
    finally { this._busy = false; }
  }
  private _download(): void { if (this._result) PDFEngine.download(this._result.blob, this._name.endsWith('.pdf') ? this._name : this._name + '.pdf'); }
}

declare global { interface HTMLElementTagNameMap { 'uwc-plugin-merge': UwcPluginMerge; } }
