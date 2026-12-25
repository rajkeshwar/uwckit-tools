// ═══════════════════════════════════════════════════════════════
//  <rf-app> — ResumeForge application shell. Composes the header
//  menubar, the editor│preview splitter, the status bar + toast and
//  the dialogs, then boots the AppController once the full light-DOM
//  tree (incl. child components) has rendered.
//  Phones (≤768px): Write / Preview fill the screen one at a time, picked
//  from the frame's bottom dock (no splitter gutters); Design (templates,
//  photo, ATS) and Export open as uwc-drawer bottom sheets.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { BIODATA_SAMPLE } from '../core/sample.js';
import { TEMPLATE_OPTIONS, MODE_OPTIONS, type DocMode } from '../core/types.js';
import '../../../shared/tools-frame.js';
import type { FrameNavItem, DockItem } from '../../../shared/tools-frame.js';
import './rf-header.js';
import './rf-inspector.js';
import './rf-dialogs.js';

interface EditorChange { html: string; text: string; }
interface SheetEl extends HTMLElement { show(): void; hide(): void; }

const PHONE = '(max-width: 768px)';

export class RfApp extends LitElement {
  static properties = { mobileView: { state: true }, narrow: { state: true } };

  /** Which pane the bottom dock shows on phones (≤768px). Ignored on desktop. */
  mobileView: 'editor' | 'preview' = 'editor';
  narrow = matchMedia(PHONE).matches;
  private mq = matchMedia(PHONE);
  private onMq = (): void => { this.narrow = this.mq.matches; };

  private onResize = (): void => { this.syncMobileLayout(); };

  private get dock(): DockItem[] {
    const bio = controller.docMode === 'biodata';
    return [
      { id: 'editor', label: 'Write', icon: 'pencil-square' },
      { id: 'preview', label: 'Preview', icon: 'eye' },
      { id: 'export', label: 'Export', icon: 'download', primary: true },
      { id: 'design', label: 'Design', icon: 'palette' },
      bio ? { id: 'photo', label: 'Photo', icon: 'person-bounding-box' } : { id: 'ats', label: 'ATS', icon: 'shield-check' },
    ];
  }

  private sheet(id: 'design-sheet' | 'export-sheet'): SheetEl | null { return this.querySelector(`#${id}`); }

  private onDock(e: Event): void {
    const id = (e as CustomEvent<{ id: string }>).detail.id;
    if (id === 'editor' || id === 'preview') this.setView(id);
    else if (id === 'design') this.showInspector('');
    else if (id === 'ats') this.showInspector('#ats-card');
    else if (id === 'photo') this.showInspector('.photo-up');
    else if (id === 'export') this.sheet('export-sheet')?.show();
  }

  /** Run an export once the sheet has closed (print dialogs and downloads need focus back). */
  private fromSheet(run: () => void): void {
    this.sheet('export-sheet')?.hide();
    setTimeout(run, 200);
  }

  /** Phones: the inspector lives in the Design sheet; wider screens: in its splitter panel. */
  private placeInspector(): void {
    const insp = this.querySelector('#inspector');
    const host = this.querySelector(this.narrow ? '#design-body' : '#inspector-panel');
    if (insp && host && insp.parentElement !== host) host.appendChild(insp);
  }

  createRenderRoot(): HTMLElement { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener('resize', this.onResize, { passive: true });
    window.addEventListener('orientationchange', this.onResize);
    this.mq.addEventListener('change', this.onMq);
  }

  disconnectedCallback(): void {
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('orientationchange', this.onResize);
    this.mq.removeEventListener('change', this.onMq);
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
    this.placeInspector();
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

  /** Bring the inspector into view and scroll to a section (phones: open the Design sheet over the preview). */
  private showInspector(sel: string): void {
    if (this.narrow) {
      this.setView('preview');
      this.sheet('design-sheet')?.show();
      if (sel) setTimeout(() => this.querySelector(`#design-sheet ${sel}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 350);
      return;
    }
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
      <tools-frame module="resume" active="editor" .nav=${this.nav} .dock=${this.dock} dock-active=${this.mobileView}
        @frame-nav=${(e: Event) => this.onNav(e)} @dock-select=${(e: Event) => this.onDock(e)}
        @scheme-change=${(e: Event) => { controller.isDark = (e as CustomEvent<{ dark: boolean }>).detail.dark; }}>

        <!-- Header: title · autosave · mode switch · template / export -->
        <span slot="header-start" class="doc-title">
          <strong id="doc-name">Untitled résumé</strong>
          <uwc-tag value="Autosaved" severity="success" dot rounded size="small"></uwc-tag>
        </span>
        <uwc-selectbutton slot="header-center" id="mode-switch" size="small" label="Document type"></uwc-selectbutton>
        <uwc-dropdown slot="header-end" id="tpl-select" class="hide-sm" size="small" aria-label="Template"></uwc-dropdown>
        <uwc-splitbutton slot="header-end" id="btn-export" class="hide-sm" size="small" label="Export" icon="download"></uwc-splitbutton>

        <!-- Hidden photo picker, opened from File ▸ Add Photo -->
        <input type="file" id="photo-input" accept="image/*" style="display:none"
          @change=${(e: Event) => this.onPhoto(e)}>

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

        <!-- Phones: Design sheet (document type + the inspector, moved in by placeInspector) -->
        <uwc-drawer id="design-sheet" position="bottom" sheet closable close-on-outside-click header="Design">
          <uwc-stack gap="md">
            <uwc-selectbutton id="m-mode-switch" fluid size="small" label="Document type" .options=${MODE_OPTIONS} .value=${controller.docMode}
              @uwc-change=${(e: Event) => { const v = (e as CustomEvent<{ value: DocMode }>).detail.value; if (v) controller.setDocMode(v); }}></uwc-selectbutton>
            <div id="design-body"></div>
          </uwc-stack>
        </uwc-drawer>

        <!-- Phones: Export sheet (the header split button's actions) -->
        <uwc-drawer id="export-sheet" position="bottom" sheet closable close-on-outside-click header="Export">
          <uwc-stack gap="sm">
            <uwc-button fluid size="large" icon="file-earmark-pdf" label="PDF · print-ready" @uwc-click=${() => this.fromSheet(() => void controller.exportAs('pdf'))}></uwc-button>
            <uwc-button fluid size="large" variant="secondary" outline icon="file-earmark-word" label="Word (.doc)" @uwc-click=${() => this.fromSheet(() => void controller.exportAs('docx'))}></uwc-button>
            <uwc-button fluid size="large" variant="secondary" outline icon="markdown" label=${controller.docMode === 'biodata' ? 'HTML' : 'Markdown'} @uwc-click=${() => this.fromSheet(() => void controller.exportAs('md'))}></uwc-button>
          </uwc-stack>
        </uwc-drawer>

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
