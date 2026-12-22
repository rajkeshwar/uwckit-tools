// ═══════════════════════════════════════════════════════════════
//  <rf-app> — ResumeForge application shell. Composes the header
//  menubar, the editor│preview splitter, the status bar + toast and
//  the dialogs, then boots the AppController once the full light-DOM
//  tree (incl. child components) has rendered.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { BIODATA_SAMPLE } from '../core/sample.js';
import { TEMPLATE_OPTIONS } from '../core/types.js';
import '../../../shared/tools-frame.js';
import type { FrameNavItem } from '../../../shared/tools-frame.js';
import './rf-header.js';
import './rf-inspector.js';
import './rf-dialogs.js';

interface EditorChange { html: string; text: string; }

export class RfApp extends LitElement {
  static properties = { mobileView: { state: true } };

  /** Which pane the mobile tab switcher shows (≤768px). Ignored on desktop. */
  mobileView: 'editor' | 'preview' | 'inspector' = 'editor';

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
    this.classList.toggle('mv-inspector', this.mobileView === 'inspector');
    this.syncMobileLayout();
  }

  /** Switch the visible pane on mobile (called from the tab bar). */
  private setView(view: 'editor' | 'preview' | 'inspector'): void {
    this.mobileView = view;
  }

  /**
   * Scale the fixed-width A4 preview down to fit the viewport. No-op cost
   * on desktop (the value is simply unused by the media queries there).
   */
  private syncMobileLayout(): void {
    // Header buttons go icon-only on phones so the toolbar stays on one row.
    const mobile = window.matchMedia('(max-width: 768px)').matches;
    void mobile;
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
      case 'editor': c.setDocMode('resume'); this.setView('editor'); this.querySelector<HTMLElement>('#editor')?.focus(); break;
      case 'templates': this.showInspector('#tpl-label'); break;
      case 'ats': c.setDocMode('resume'); this.showInspector('#ats-card'); break;
      case 'mode-biodata': c.setDocMode('biodata'); this.setView('editor'); break;
      case 'sample': c.loadSample(); break;
      case 'clear': c.clearEditor(); break;
    }
  }

  /** Bring the inspector into view (mobile: switch pane) and scroll to a section. */
  private showInspector(sel: string): void {
    this.setView('inspector');
    requestAnimationFrame(() => this.querySelector(sel)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  private nav: FrameNavItem[] = [
    { id: 'build', label: 'Build', icon: 'pencil-square', items: [
      { id: 'editor', label: 'Editor', icon: 'code-square' },
      { id: 'templates', label: 'Templates', icon: 'layout-text-window', badge: String(TEMPLATE_OPTIONS.length) },
      { id: 'mode-biodata', label: 'Biodata', icon: 'person-vcard' } ] },
    { id: 'check', label: 'Optimise', icon: 'graph-up-arrow', items: [
      { id: 'ats', label: 'ATS check', icon: 'shield-check' },
      { id: 'sample', label: 'Sample résumés', icon: 'files' },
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

        <!-- Header: title · autosave · mode switch · template / export -->
        <span slot="header-start" class="doc-title">
          <strong id="doc-name">Untitled résumé</strong>
          <uwc-tag value="Autosaved" severity="success" dot rounded size="small"></uwc-tag>
        </span>
        <uwc-selectbutton slot="header-center" id="mode-switch" size="small" label="Document type"></uwc-selectbutton>
        <uwc-dropdown slot="header-end" id="tpl-select" size="small" aria-label="Template"></uwc-dropdown>
        <uwc-splitbutton slot="header-end" id="btn-export" size="small" label="Export" icon="download"></uwc-splitbutton>

        <!-- Hidden photo picker, opened from File ▸ Add Photo -->
        <input type="file" id="photo-input" accept="image/*" style="display:none"
          @change=${(e: Event) => this.onPhoto(e)}>

        <!-- Mobile-only Editor / Preview switcher (hidden ≥769px via CSS) -->
        <uwc-selectbutton class="mobile-tabs" fluid size="small" label="Pane" .value=${this.mobileView}
          .options=${[{ label: 'Editor', value: 'editor', icon: 'pencil' }, { label: 'Preview', value: 'preview', icon: 'eye' }, { label: 'Inspector', value: 'inspector', icon: 'sliders' }]}
          @uwc-change=${(e: Event) => { const v = (e as CustomEvent<{ value: 'editor' | 'preview' }>).detail.value; if (v) this.setView(v); }}></uwc-selectbutton>

        <!-- MAIN LAYOUT: editor | preview -->
        <div id="workspace">
          <uwc-splitter id="main" state-key="rf-split">
            <uwc-splitter-panel id="editor-panel" size="36" min-size="22">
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

            <uwc-splitter-panel id="preview-panel" size="40" min-size="28">
              <div id="preview-scroll">
                <uwc-flex class="pv-head" align="center" gap="sm">
                  <span class="label">Live preview</span>
                  <uwc-tag id="tplname" value="A4 · Classic Standard" severity="secondary" size="small"></uwc-tag>
                </uwc-flex>
                <div class="resume-page" id="resume-page"></div>
              </div>
            </uwc-splitter-panel>

            <uwc-splitter-panel id="inspector-panel" size="24" min-size="18">
              <rf-inspector id="inspector"></rf-inspector>
            </uwc-splitter-panel>
          </uwc-splitter>
        </div>

        <uwc-toast id="app-toast" position="bottom-center" life="3000"></uwc-toast>
        <rf-dialogs></rf-dialogs>

        <!-- Status bar -->
        <span slot="status-start" id="statusbar">
          <span id="pgcount">1 page</span><span id="wcount">0 words</span>
          <span id="status-msg"></span>
        </span>
        <span slot="status-end" id="print-tip">Print tip: set margins to “None” and enable background graphics</span>
      </tools-frame>
    `;
  }
}

customElements.define('rf-app', RfApp);
