// ═══════════════════════════════════════════════════════════════
//  <bc-mobile> — mobile-only chrome: top bar, editor/preview tabs,
//  bottom action toolbar, and the slide-up "All Tools" sheet.
//  Visibility is driven by AppController.checkMobile(). Light DOM.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { MARGIN_OPTIONS, FONTSIZE_OPTIONS, DOC_MODE_OPTIONS, type DocMode } from '../core/types.js';

interface UwcDropdown extends HTMLElement { options: { label: string; value: string }[]; value: string; }
interface UwcSelect extends HTMLElement { options: unknown[]; value: unknown; }

export class BcMobile extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  firstUpdated(): void { void this.wireDropdowns(); void this.wireModeSelect(); }

  private async wireModeSelect(): Promise<void> {
    await customElements.whenDefined('uwc-selectbutton');
    const sel = this.querySelector('#mob-doc-mode') as UwcSelect | null;
    if (!sel) return;
    sel.options = DOC_MODE_OPTIONS;
    sel.value = controller.docMode;
    sel.addEventListener('uwc-change', (e) => {
      const v = (e as CustomEvent<{ value: DocMode }>).detail.value;
      if (v) controller.setDocMode(v);
    });
  }

  private async wireDropdowns(): Promise<void> {
    await customElements.whenDefined('uwc-dropdown');
    const m = this.querySelector('#mob-sel-margin') as UwcDropdown | null;
    const f = this.querySelector('#mob-sel-fs') as UwcDropdown | null;
    if (m) {
      m.options = MARGIN_OPTIONS; m.value = '2.4cm';
      m.addEventListener('uwc-change', (e) =>
        controller.setMargin((e as CustomEvent<{ value: string }>).detail.value));
    }
    if (f) {
      f.options = FONTSIZE_OPTIONS; f.value = '11.5pt';
      f.addEventListener('uwc-change', (e) =>
        controller.setFontSize((e as CustomEvent<{ value: string }>).detail.value));
    }
  }

  render(): TemplateResult {
    const c = controller;
    const close = () => c.closeMobSheet();
    return html`
      <!-- MOBILE TOP NAV -->
      <div id="mob-topbar" style="display:none">
        <div class="mob-brand">
          <uwc-icon name="book-half" size="22px" color="#c9a84c"></uwc-icon>
          <span class="mob-brand-name">BookCraft</span>
        </div>
        <uwc-selectbutton id="mob-doc-mode" size="sm" label="Document mode" style="margin:0 6px"></uwc-selectbutton>
        <div class="mob-topbar-spacer"></div>
        <uwc-button size="small" outline icon-only icon="arrow-counterclockwise" @click=${() => c.doUndo()} title="Undo" id="mob-undo-btn"></uwc-button>
        <uwc-button size="small" outline icon-only icon="arrow-clockwise" @click=${() => c.doRedo()} title="Redo" id="mob-redo-btn"></uwc-button>
        <uwc-button size="small" outline icon-only icon="download" @click=${() => c.showPrintTip()} title="Export PDF"></uwc-button>
      </div>

      <!-- EDITOR/PREVIEW TABS -->
      <div id="mobile-tabs" style="display:none">
        <div class="mob-tab active" id="mob-editor-tab" @click=${() => c.switchMobileTab('editor')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          Editor
        </div>
        <div class="mob-tab" id="mob-preview-tab" @click=${() => c.switchMobileTab('preview')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          Preview
        </div>
      </div>

      <!-- SLIDE-UP SHEET -->
      <div id="mob-sheet-overlay" @click=${close}></div>
      <div id="mob-sheet">
        <div class="mob-sheet-handle"></div>
        <div class="mob-sheet-hdr">
          <span class="mob-sheet-title"><uwc-icon name="stars" size="16px"></uwc-icon> All Tools</span>
          <div class="mob-sheet-close" @click=${close}><uwc-icon name="x-lg"></uwc-icon></div>
        </div>

        <uwc-accordion stacked style="margin:10px 12px 6px">
          <uwc-accordion-panel header="Headings &amp; Structure">
            <div class="mob-tile-grid">
              <uwc-button size="small" outline label="H1" icon="type-h1" icon-pos="top" @click=${() => { c.ins('h1'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="H2" icon="type-h2" icon-pos="top" @click=${() => { c.ins('h2'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="H3" icon="type-h3" icon-pos="top" @click=${() => { c.ins('h3'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="Bullets" icon="list-ul" icon-pos="top" @click=${() => { c.ins('ul'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="Numbered" icon="list-ol" icon-pos="top" @click=${() => { c.ins('ol'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="Quote" icon="blockquote-left" icon-pos="top" @click=${() => { c.ins('quote'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="Table" icon="table" icon-pos="top" @click=${() => { c.ins('table'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="Code Blk" icon="code-slash" icon-pos="top" @click=${() => { c.ins('codeblock'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="Divider" icon="dash-lg" icon-pos="top" @click=${() => { c.ins('hr'); close(); }}></uwc-button>
            </div>
          </uwc-accordion-panel>
          <uwc-accordion-panel header="Image &amp; Page">
            <div class="mob-tile-grid">
              <uwc-button size="small" outline label="Image" icon="image-fill" icon-pos="top" @click=${() => { c.openModal('img-modal'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="Header" icon="file-earmark-image" icon-pos="top" @click=${() => { c.openModal('header-modal'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="Wtrmark" icon="droplet" icon-pos="top" @click=${() => { c.openModal('watermark-modal'); close(); }}></uwc-button>
              <uwc-button size="small" outline label="AI Guide" icon="stars" icon-pos="top" @click=${() => { c.openModal('ai-guide-modal'); close(); }}></uwc-button>
            </div>
          </uwc-accordion-panel>
        </uwc-accordion>

        <div class="mob-sheet-section">
          <div class="mob-sheet-label">Theme</div>
          <div class="mob-theme-row">
            <div class="mob-theme-chip active" id="mob-t-classic" @click=${() => { c.setTheme('classic'); close(); }}>Classic</div>
            <div class="mob-theme-chip" id="mob-t-handwritten" @click=${() => { c.setTheme('handwritten'); close(); }}>Handwritten</div>
            <div class="mob-theme-chip" id="mob-t-modern" @click=${() => { c.setTheme('modern'); close(); }}>Modern</div>
            <div class="mob-theme-chip" id="mob-t-academic" @click=${() => { c.setTheme('academic'); close(); }}>Academic</div>
          </div>
        </div>

        <div class="mob-sheet-section">
          <div class="mob-sheet-label">Page Settings</div>
          <div class="mob-settings-row">
            <label>Margin</label>
            <uwc-dropdown size="sm" id="mob-sel-margin" placeholder="Select margin…" style="flex:1"></uwc-dropdown>
          </div>
          <div class="mob-settings-row">
            <label>Font Size</label>
            <uwc-dropdown size="sm" id="mob-sel-fs" placeholder="Select font size…" style="flex:1"></uwc-dropdown>
          </div>
        </div>

        <div class="mob-sheet-section">
          <div class="mob-sheet-label">Export</div>
          <div class="mob-tile-grid">
            <uwc-button size="small" outline label="PDF" icon="file-earmark-pdf" icon-pos="top" @click=${() => { c.showPrintTip(); close(); }}></uwc-button>
            <uwc-button size="small" outline label="HTML" icon="code-slash" icon-pos="top" @click=${() => { void c.exportAs('html'); close(); }}></uwc-button>
            <uwc-button size="small" outline label="EPUB" icon="book" icon-pos="top" @click=${() => { void c.exportAs('epub'); close(); }}></uwc-button>
          </div>
        </div>

        <div class="mob-sheet-section" style="padding-bottom:18px">
          <div class="mob-sheet-label">More</div>
          <div class="mob-tile-grid">
            <uwc-button size="small" outline label="Sample" icon="file-earmark-text" icon-pos="top" @click=${() => { c.loadSample(); close(); }}></uwc-button>
            <uwc-button size="small" outline label="Dark/Light" icon="moon-stars" icon-pos="top" @click=${() => { c.toggleDark(); close(); }} id="mob-dark-tile"></uwc-button>
            <uwc-button size="small" outline label="Clear" icon="trash" icon-pos="top" @click=${() => { c.clearEditor(); close(); }}></uwc-button>
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define('bc-mobile', BcMobile);
