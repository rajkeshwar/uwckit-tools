// ═══════════════════════════════════════════════════════════════
//  <bc-app> — BookCraft application shell, composed inside the shared
//  <tools-frame>: header (mode · theme · page setup · AI guide · export),
//  an editor│preview splitter with a format bar, the status bar, toast
//  and dialogs. Boots the AppController once the light-DOM tree rendered.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import '../../../shared/tools-frame.js';
import type { FrameNavItem } from '../../../shared/tools-frame.js';
import './bc-toolbar.js';
import './bc-dialogs.js';
import './bc-page-settings.js';

export class BcApp extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this.classList.add('mv-editor');
  }

  firstUpdated(): void {
    // Wait for child custom elements to render their light DOM, then init.
    requestAnimationFrame(() => requestAnimationFrame(() => controller.init()));
  }

  private nav: FrameNavItem[] = [
    { id: 'write', label: 'Write', icon: 'pencil-square', items: [
      { id: 'editor', label: 'Editor', icon: 'code-square' },
      { id: 'mode-book', label: 'Book mode', icon: 'journal-richtext' },
      { id: 'mode-question', label: 'Question paper', icon: 'patch-question' },
      { id: 'mode-notes', label: 'Notes mode', icon: 'journal-text' } ] },
    { id: 'publish', label: 'Publish', icon: 'send', items: [
      { id: 'sample', label: 'Load sample', icon: 'file-earmark-text' },
      { id: 'export-pdf', label: 'Export PDF', icon: 'file-earmark-pdf' },
      { id: 'export-html', label: 'Export HTML', icon: 'filetype-html' },
      { id: 'export-epub', label: 'Export EPUB', icon: 'book' },
      { id: 'ai', label: 'AI writing guide', icon: 'stars' } ] },
  ];

  private onNav(e: Event): void {
    const id = (e as CustomEvent<{ id: string }>).detail.id;
    const c = controller;
    if (id === 'editor') c.switchMobileTab('editor');
    else if (id.startsWith('mode-')) c.setDocMode(id.slice(5) as 'book' | 'question' | 'notes');
    else if (id === 'sample') c.loadSample();
    else if (id === 'export-pdf') c.showPrintTip();
    else if (id === 'export-html') void c.exportAs('html');
    else if (id === 'export-epub') void c.exportAs('epub');
    else if (id === 'ai') c.openModal('ai-guide-modal');
  }

  render(): TemplateResult {
    const c = controller;
    return html`
      <bc-toolbar></bc-toolbar>
      <tools-frame module="bookcraft" active="editor" .nav=${this.nav}
        @frame-nav=${(e: Event) => this.onNav(e)}
        @scheme-change=${(e: Event) => c.setDark((e as CustomEvent<{ dark: boolean }>).detail.dark)}>

        <!-- Header -->
        <span slot="header-start" class="doc-title"><strong>Book studio</strong></span>
        <uwc-selectbutton slot="header-center" id="doc-mode-select" size="small" label="Document mode"></uwc-selectbutton>
        <uwc-dropdown slot="header-end" id="theme-select" class="hide-sm" size="small" aria-label="Book theme"></uwc-dropdown>
        <uwc-overlay slot="header-end" id="overlay-theme" class="hide-sm" placement="bottom-end">
          <uwc-button slot="trigger" variant="secondary" outline size="small" icon="sliders" label="Page"></uwc-button>
          <div slot="content" class="page-pop">
            <span class="label">Page settings</span>
            <bc-page-settings id="page-settings-ctrl"></bc-page-settings>
          </div>
        </uwc-overlay>
        <uwc-button slot="header-end" class="hide-sm" variant="secondary" text size="small" icon="stars" label="AI guide"
          @uwc-click=${() => c.openModal('ai-guide-modal')}></uwc-button>
        <uwc-splitbutton slot="header-end" id="btn-export" size="small" label="Export" icon="download"></uwc-splitbutton>

        <!-- Mobile-only Editor / Preview switcher (hidden ≥769px via CSS) -->
        <uwc-selectbutton class="mobile-tabs" id="mobile-pane" fluid size="small" label="Pane"></uwc-selectbutton>

        <div id="workspace">
          <uwc-splitter id="main" state-key="bookcraft-layout">
            <uwc-splitter-panel id="editor-panel" size="46" min-size="25">
              <!-- Format bar: insert helpers, undo / redo -->
              <uwc-toolbar class="fmt-bar" aria-label="Formatting">
                <span slot="start" class="grp-inline">
                  <uwc-button id="btn-fmt" variant="secondary" text size="small" icon="type" label="Format"></uwc-button>
                  <uwc-menu id="menu-fmt" trigger-id="btn-fmt"></uwc-menu>
                  <uwc-button id="btn-call" variant="secondary" text size="small" icon="info-circle" label="Callouts"></uwc-button>
                  <uwc-menu id="menu-call" trigger-id="btn-call"></uwc-menu>
                  <uwc-button id="btn-layout" variant="secondary" text size="small" icon="layout-text-sidebar" label="Layout"></uwc-button>
                  <uwc-menu id="menu-layout" trigger-id="btn-layout"></uwc-menu>
                  <uwc-button variant="secondary" text iconOnly size="small" icon="image" aria-label="Insert image"
                    @uwc-click=${() => c.openModal('img-modal')}></uwc-button>
                  <uwc-button id="btn-page" variant="secondary" text iconOnly size="small" icon="three-dots" aria-label="More page options"></uwc-button>
                  <uwc-menu id="menu-page" trigger-id="btn-page"></uwc-menu>
                  <span class="fmt-sep"></span>
                  <uwc-button id="undo-btn" variant="secondary" text iconOnly size="small" icon="arrow-counterclockwise" aria-label="Undo"
                    @uwc-click=${() => c.doUndo()}></uwc-button>
                  <uwc-button id="redo-btn" variant="secondary" text iconOnly size="small" icon="arrow-clockwise" aria-label="Redo"
                    @uwc-click=${() => c.doRedo()}></uwc-button>
                                </span>
              </uwc-toolbar>
              <div class="panel-bar">
                <span class="panel-label"><uwc-icon name="pencil" size="13px"></uwc-icon> Markdown</span>
                <uwc-tag rounded variant="outlined" size="small" id="wc">0 words · 0 chars</uwc-tag>
              </div>
              <!-- Native textarea: the controller needs selection APIs for snippet insertion -->
              <textarea id="editor" spellcheck="false" aria-label="Markdown source"
                placeholder="Start writing your book…&#10;Use the toolbar above or load a sample to see all available syntax."></textarea>
            </uwc-splitter-panel>

            <uwc-splitter-panel id="preview-panel" min-size="25">
              <div class="panel-bar">
                <span class="panel-label"><uwc-icon name="book" size="13px"></uwc-icon> Preview</span>
                <span class="panel-badges">
                  <uwc-selectbutton id="preview-mode" size="small" label="Preview style"></uwc-selectbutton>
                </span>
              </div>
              <div id="preview-scroll"></div>
            </uwc-splitter-panel>
          </uwc-splitter>
        </div>

        <uwc-toast id="app-toast" position="bottom-center" life="3000"></uwc-toast>
        <bc-dialogs></bc-dialogs>

        <!-- Status bar -->
        <span slot="status-start" id="statusbar">
          <span class="status-dot"></span><span id="status-msg">Ready — BookCraft</span>
        </span>
        <uwc-tag slot="status-end" value="Saved locally" severity="success" dot size="small"></uwc-tag>
      </tools-frame>
    `;
  }
}

customElements.define('bc-app', BcApp);
