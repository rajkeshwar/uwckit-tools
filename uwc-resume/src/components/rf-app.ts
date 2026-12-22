// ═══════════════════════════════════════════════════════════════
//  <rf-app> — ResumeForge application shell. Composes the header
//  menubar, the editor│preview splitter, the status bar + toast and
//  the dialogs, then boots the AppController once the full light-DOM
//  tree (incl. child components) has rendered.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { BIODATA_SAMPLE } from '../core/sample.js';
import '../../../shared/tools-frame.js';
import type { FrameNavItem } from '../../../shared/tools-frame.js';
import './rf-header.js';
import './rf-dialogs.js';

interface EditorChange { html: string; text: string; }

export class RfApp extends LitElement {
  static properties = { mobileView: { state: true } };

  /** Which pane the mobile tab switcher shows (≤768px). Ignored on desktop. */
  mobileView: 'editor' | 'preview' = 'editor';

  private onResize = (): void => { this.syncMobileLayout(); };

  createRenderRoot(): HTMLElement { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('orientationchange', this.onResize);
  }

  disconnectedCallback(): void {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
    this.ro?.disconnect();
    super.disconnectedCallback();
  }

  firstUpdated(): void {
    // Wait for child custom elements to render their light DOM, then init.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      controller.init();
      this.syncMobileLayout();
      // Re-fit the A4 preview whenever the splitter / window resizes its column.
      const scroll = this.querySelector('#preview-scroll');
      if (scroll && 'ResizeObserver' in window) {
        this.ro = new ResizeObserver(() => this.syncMobileLayout());
        this.ro.observe(scroll);
      }
    }));
  }

  updated(): void {
    this.classList.toggle('mv-editor', this.mobileView === 'editor');
    this.classList.toggle('mv-preview', this.mobileView === 'preview');
    this.syncMobileLayout();
  }

  /** Switch the visible pane on mobile (called from the tab bar). */
  private setView(view: 'editor' | 'preview'): void {
    this.mobileView = view;
  }

  /**
   * Scale the fixed-width A4 preview down to fit the viewport. No-op cost
   * on desktop (the value is simply unused by the media queries there).
   */
  private syncMobileLayout(): void {
    // Header buttons go icon-only on phones so the toolbar stays on one row.
    const mobile = window.matchMedia('(max-width: 768px)').matches;
    for (const id of ['btn-template', 'btn-file']) {
      const b = this.querySelector(`#${id}`) as (HTMLElement & { iconOnly?: boolean; label?: string }) | null;
      if (!b) continue;
      b.dataset.label ??= b.label ?? '';
      b.label = mobile ? undefined : b.dataset.label;
      b.iconOnly = mobile;
      b.setAttribute('aria-label', b.dataset.label);
    }
    // A4 width at 96dpi (210mm): scale the page to fit the preview column.
    const scroll = this.querySelector('#preview-scroll') as HTMLElement | null;
    const avail = (scroll?.clientWidth ?? 0) - 24;
    if (avail > 0) {
      const scale = Math.min(1, avail / 793.7);
      this.style.setProperty('--rf-pscale', scale.toFixed(3));
    }
  }

  private ro?: ResizeObserver;

  /** Tool navigation from the shared frame's sidebar. */
  private onNav(e: Event): void {
    const id = (e as CustomEvent<{ id: string }>).detail.id;
    const c = controller;
    switch (id) {
      case 'editor': this.setView('editor'); break;
      case 'mode-resume': c.setDocMode('resume'); break;
      case 'mode-biodata': c.setDocMode('biodata'); break;
      case 'sample': c.loadSample(); break;
      case 'photo': c.pickPhoto(); break;
      case 'clear': c.clearEditor(); break;
      case 'export-pdf': void c.exportAs('pdf'); break;
      case 'export-doc': void c.exportAs('docx'); break;
    }
  }

  private nav: FrameNavItem[] = [
    { id: 'build', label: 'Build', icon: 'pencil-square', items: [
      { id: 'editor', label: 'Editor', icon: 'code-square' },
      { id: 'mode-resume', label: 'Résumé mode', icon: 'file-earmark-person' },
      { id: 'mode-biodata', label: 'Bio Data mode', icon: 'heart' } ] },
    { id: 'doc', label: 'Document', icon: 'file-earmark', items: [
      { id: 'sample', label: 'Load sample', icon: 'file-earmark-text' },
      { id: 'photo', label: 'Add photo', icon: 'camera' },
      { id: 'export-pdf', label: 'Export PDF', icon: 'file-earmark-pdf' },
      { id: 'export-doc', label: 'Export Word', icon: 'file-earmark-word' },
      { id: 'clear', label: 'Clear editor', icon: 'trash' } ] },
  ];

  private onPhoto(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) controller.setPhotoFile(file);
    (e.target as HTMLInputElement).value = '';
  }

  render(): TemplateResult {
    return html`
      <rf-header></rf-header>
      <tools-frame module="resume" active="editor" .nav=${this.nav}
        @frame-nav=${(e: Event) => this.onNav(e)}
        @scheme-change=${(e: Event) => { controller.isDark = (e as CustomEvent<{ dark: boolean }>).detail.dark; }}>

        <!-- Header: title · mode switch · template / file / export -->
        <span slot="header-start" class="doc-title">
          <strong>Résumé builder</strong>
          <uwc-tag value="ATS-friendly" severity="success" dot rounded size="small"></uwc-tag>
        </span>
        <uwc-selectbutton slot="header-center" id="mode-switch" size="small" label="Document mode"></uwc-selectbutton>
        <uwc-button slot="header-end" id="btn-template" variant="secondary" outline size="small" icon="palette" label="Template"></uwc-button>
        <uwc-menu slot="header-end" id="menu-template" trigger-id="btn-template" placement="bottom-end"></uwc-menu>
        <uwc-button slot="header-end" id="btn-file" class="hide-sm" variant="secondary" text size="small" icon="file-earmark" label="File"></uwc-button>
        <uwc-menu slot="header-end" id="menu-file" trigger-id="btn-file" placement="bottom-end"></uwc-menu>
        <uwc-splitbutton slot="header-end" id="btn-export" size="small" label="Export" icon="download"></uwc-splitbutton>

        <!-- Hidden photo picker, opened from File ▸ Add Photo -->
        <input type="file" id="photo-input" accept="image/*" style="display:none"
          @change=${(e: Event) => this.onPhoto(e)}>

        <!-- Mobile-only Editor / Preview switcher (hidden ≥769px via CSS) -->
        <uwc-selectbutton class="mobile-tabs" fluid size="small" label="Pane" .value=${this.mobileView}
          .options=${[{ label: 'Editor', value: 'editor', icon: 'pencil' }, { label: 'Preview', value: 'preview', icon: 'eye' }]}
          @uwc-change=${(e: Event) => { const v = (e as CustomEvent<{ value: 'editor' | 'preview' }>).detail.value; if (v) this.setView(v); }}></uwc-selectbutton>

        <!-- MAIN LAYOUT: editor | preview -->
        <div id="workspace">
          <uwc-splitter id="main" state-key="resumeforge-layout">
            <uwc-splitter-panel id="editor-panel" size="44" min-size="25">
              <div class="panel-bar">
                <span class="panel-label">
                  <uwc-icon name="pencil" size="13px"></uwc-icon>
                  <span id="editor-mode-label">Markdown Editor</span>
                </span>
                <div class="panel-badges">
                  <uwc-tag rounded variant="outlined" size="small" id="editor-mode-badge">Markdown</uwc-tag>
                  <uwc-tag rounded variant="outlined" size="small" id="wcount">0 words</uwc-tag>
                </div>
              </div>
              <!-- Resume mode: Markdown source (native textarea: the controller needs selection APIs) -->
              <textarea id="editor" spellcheck="false" aria-label="Résumé Markdown source"
                placeholder="Write your resume in Markdown…"></textarea>
              <!-- Bio Data mode: rich-text editor for non-technical users -->
              <uwc-editor id="bio-editor" fluid style="display:none"
                label="Bio-Data editor"
                placeholder="Fill in your biodata details…"
                .value=${BIODATA_SAMPLE}
                @uwc-change=${(e: Event) => {
                  const d = (e as CustomEvent<EditorChange>).detail;
                  controller.setBioHtml(d.html, d.text);
                }}></uwc-editor>
            </uwc-splitter-panel>

            <uwc-splitter-panel id="preview-panel" min-size="25">
              <div class="panel-bar preview-toolbar">
                <span class="panel-label"><uwc-icon name="eye" size="13px"></uwc-icon> Live preview</span>
                <div class="panel-badges">
                  <uwc-tag rounded variant="outlined" size="small" id="pgcount">1 page</uwc-tag>
                  <uwc-tag rounded variant="outlined" size="small" id="tplname">Classic Standard</uwc-tag>
                </div>
              </div>
              <div id="preview-scroll">
                <div class="resume-page" id="resume-page"></div>
              </div>
            </uwc-splitter-panel>
          </uwc-splitter>
        </div>

        <uwc-toast id="app-toast" position="bottom-center" life="3000"></uwc-toast>
        <rf-dialogs></rf-dialogs>

        <!-- Status bar -->
        <span slot="status-start" id="statusbar">
          <span class="status-dot"></span><span>ATS compliant</span>
          <span id="status-msg">Ready — ResumeForge</span>
        </span>
        <span slot="status-end" id="ccount">0 chars</span>
      </tools-frame>
    `;
  }
}

customElements.define('rf-app', RfApp);
