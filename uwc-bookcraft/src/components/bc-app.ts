// ═══════════════════════════════════════════════════════════════
//  <bc-app> — BookCraft application shell. Composes the toolbar,
//  the editor│preview splitter, the status bar + toast, the mobile
//  chrome and all dialogs, then boots the AppController once the
//  full light-DOM tree (incl. child components) has rendered.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import './bc-toolbar.js';
import './bc-mobile.js';
import './bc-dialogs.js';

export class BcApp extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  firstUpdated(): void {
    // Wait for child custom elements to render their light DOM, then init.
    requestAnimationFrame(() => requestAnimationFrame(() => controller.init()));
  }

  render(): TemplateResult {
    const c = controller;
    return html`
      <bc-toolbar></bc-toolbar>
      <bc-mobile></bc-mobile>

      <!-- MAIN LAYOUT -->
      <uwc-splitter id="main" state-key="bookcraft-layout" gutter-size="4" style="flex:1;overflow:hidden;display:flex">
        <uwc-splitter-panel id="editor-panel" size="46" style="display:flex;flex-direction:column;border-right:1px solid var(--border)">
          <div class="panel-bar">
            <span class="panel-label"><uwc-icon name="pencil" size="13px"></uwc-icon> Markdown</span>
            <span class="counter" id="wc">0 words · 0 chars</span>
          </div>
          <textarea id="editor" spellcheck="false"
            placeholder="Start writing your book…&#10;Use the toolbar above or load a sample to see all available syntax."></textarea>
        </uwc-splitter-panel>

        <uwc-splitter-panel id="preview-panel" style="display:flex;flex-direction:column;overflow:hidden">
          <div class="panel-bar">
            <span class="panel-label"><uwc-icon name="book" size="13px"></uwc-icon> Preview</span>
            <div class="preview-tabs">
              <uwc-button size="small" variant="warning" label="Book"
                @click=${(e: Event) => c.setPreviewMode('book', e.currentTarget as Element)}></uwc-button>
              <uwc-button size="small" variant="warning" outline label="Plain"
                @click=${(e: Event) => c.setPreviewMode('plain', e.currentTarget as Element)}></uwc-button>
            </div>
            <span id="page-info" style="font-size:10.5px;color:var(--muted);margin-left:10px">1 page</span>
          </div>
          <div id="preview-scroll"></div>
        </uwc-splitter-panel>
      </uwc-splitter>

      <!-- MOBILE BOTTOM ACTION TOOLBAR (after #main for correct stacking) -->
      <div id="mob-toolbar" style="display:none">
        <uwc-button size="small" outline label="Heading" icon="type-h2" icon-pos="top" @click=${() => c.ins('h2')}></uwc-button>
        <uwc-button size="small" outline label="List" icon="list-ul" icon-pos="top" @click=${() => c.ins('ul')}></uwc-button>
        <uwc-button size="small" outline label="Quote" icon="blockquote-left" icon-pos="top" @click=${() => c.ins('quote')}></uwc-button>
        <div class="mob-action-divider"></div>
        <uwc-button size="small" outline label="Image" icon="image" icon-pos="top" @click=${() => c.openModal('img-modal')}></uwc-button>
        <div class="mob-action-divider"></div>
        <uwc-button size="small" outline label="More" icon="three-dots" icon-pos="top" @click=${() => c.openMobSheet()}></uwc-button>
      </div>

      <!-- STATUS BAR -->
      <div id="statusbar">
        <div class="status-dot"></div>
        <span id="status-msg">Ready — BookCraft</span>
      </div>
      <uwc-toast id="app-toast" position="bottom-center" life="3000"></uwc-toast>

      <bc-dialogs></bc-dialogs>
    `;
  }
}

customElements.define('bc-app', BcApp);
