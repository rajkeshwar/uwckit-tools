// ═══════════════════════════════════════════════════════════════
//  <bc-app> — BookCraft application shell, composed inside the shared
//  <tools-frame>: header (mode · theme · page setup · AI guide · export),
//  an editor│preview splitter with a format bar, the status bar, toast
//  and dialogs. Boots the AppController once the light-DOM tree rendered.
//  Phones (≤768px): one pane at a time (Write / Preview) picked from the
//  frame's bottom dock, no splitter gutters; Design (inspector) and Export
//  open as uwc-drawer bottom sheets over the live preview.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import '../../../shared/tools-frame.js';
import type { FrameNavItem, DockItem } from '../../../shared/tools-frame.js';
import { DOC_MODE_OPTIONS, type DocMode } from '../core/types.js';
import './bc-toolbar.js';
import './bc-dialogs.js';
import './bc-inspector.js';

interface DialogEl extends HTMLElement { show(): void; hide(): void; }

const PHONE = '(max-width: 768px)';

export class BcApp extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this.classList.add('mv-editor');
    this.mq.addEventListener('change', this.onMq);
  }

  disconnectedCallback(): void {
    this.mq.removeEventListener('change', this.onMq);
    super.disconnectedCallback();
  }

  private mq = matchMedia(PHONE);
  private onMq = (): void => { this.narrow = this.mq.matches; };

  /** Phones: the inspector lives in the Design sheet; wider screens: in its splitter panel. */
  private placeInspector(): void {
    const insp = this.querySelector('#inspector');
    const host = this.querySelector(this.narrow ? '#design-body' : '#inspector-panel');
    if (insp && host && insp.parentElement !== host) host.appendChild(insp);
  }

  updated(): void { this.placeInspector(); }

  firstUpdated(): void {
    // Set once, imperatively: Lit re-applies array bindings on every render, which would
    // overwrite the live book title the controller writes into the breadcrumb.
    (this.querySelector('#crumbs') as (HTMLElement & { model?: unknown }) | null)!.model = [{ label: 'BookCraft' }, { label: 'Untitled book' }];
    // Wait for child custom elements to render their light DOM, then init.
    requestAnimationFrame(() => requestAnimationFrame(() => controller.init()));
  }

  static properties = { outline: { state: true }, narrow: { state: true }, view: { state: true } };
  outline: Array<{ level: number; text: string; line: number }> = [];
  narrow = matchMedia(PHONE).matches;
  /** Pane shown on phones; the controller sets it through switchMobileTab(). */
  view: 'editor' | 'preview' = 'editor';

  private get dock(): DockItem[] {
    return [
      { id: 'editor', label: 'Write', icon: 'pencil-square' },
      { id: 'preview', label: 'Preview', icon: 'eye' },
      { id: 'export', label: 'Export', icon: 'download', primary: true },
      { id: 'design', label: 'Design', icon: 'palette' },
      { id: 'outline', label: 'Outline', icon: 'list-nested' },
    ];
  }

  private sheet(id: 'design-sheet' | 'export-sheet'): DialogEl | null { return this.querySelector(`#${id}`); }

  /** Bottom dock (phones): panes switch in place, Design / Export / Outline open over them. */
  private onDock(e: Event): void {
    const id = (e as CustomEvent<{ id: string }>).detail.id;
    if (id === 'editor' || id === 'preview') controller.switchMobileTab(id);
    else if (id === 'design') controller.switchMobileTab('settings');
    else if (id === 'export') this.sheet('export-sheet')?.show();
    else if (id === 'outline') (this.querySelector('#outline-dialog') as DialogEl | null)?.show();
  }

  /** Run an export from the sheet once it has closed (print dialogs and downloads need focus back). */
  private fromSheet(run: () => void): void {
    this.sheet('export-sheet')?.hide();
    setTimeout(run, 200);
  }

  /** Called by the controller after each render with the document's headings. */
  setOutline(h: Array<{ level: number; text: string; line: number }>): void {
    if (h.length === this.outline.length && h.every((x, i) => x.text === this.outline[i]!.text && x.level === this.outline[i]!.level)) return;
    this.outline = h;
  }

  private get nav(): FrameNavItem[] {
    return [
      { id: 'write', label: 'Write', icon: 'pencil-square', items: [
        { id: 'editor', label: 'Editor', icon: 'code-square' },
        { id: 'outline', label: 'Outline', icon: 'list-nested', badge: this.outline.length ? String(this.outline.length) : undefined },
        { id: 'assets', label: 'Images & assets', icon: 'images' } ] },
      { id: 'design', label: 'Design', icon: 'palette', items: [
        { id: 'themes', label: 'Book themes', icon: 'brush' },
        { id: 'cover', label: 'Cover & header', icon: 'card-image' },
        { id: 'wm', label: 'Watermark', icon: 'droplet-half' } ] },
      { id: 'pub', label: 'Publish', icon: 'send', items: [
        { id: 'exp', label: 'Exports', icon: 'download' },
        { id: 'ai', label: 'AI writing guide', icon: 'stars' } ] },
    ];
  }

  private onNav(e: Event): void {
    const id = (e as CustomEvent<{ id: string }>).detail.id;
    const c = controller;
    if (id === 'editor') c.switchMobileTab('editor');
    else if (id === 'outline') (this.querySelector('#outline-dialog') as DialogEl | null)?.show();
    else if (id === 'assets') c.openModal('img-modal');
    else if (id === 'themes') c.showInspector('theme');
    else if (id === 'cover') c.openModal('header-modal');
    else if (id === 'wm') c.openModal('watermark-modal');
    else if (id === 'exp') c.showInspector('export');
    else if (id === 'ai') c.openModal('ai-guide-modal');
  }

  private gotoHeading(line: number): void {
    (this.querySelector('#outline-dialog') as DialogEl | null)?.hide();
    // Let the dialog finish closing (it restores focus) before moving the caret.
    setTimeout(() => controller.gotoLine(line), 250);
  }

  render(): TemplateResult {
    const c = controller;
    return html`
      <bc-toolbar></bc-toolbar>
      <tools-frame module="bookcraft" active="editor" .nav=${this.nav} .dock=${this.dock} dock-active=${this.view}
        @frame-nav=${(e: Event) => this.onNav(e)} @dock-select=${(e: Event) => this.onDock(e)}
        @scheme-change=${(e: Event) => c.setDark((e as CustomEvent<{ dark: boolean }>).detail.dark)}>

        <!-- Header: breadcrumb + status tag · document mode · undo / present / export -->
        <uwc-breadcrumb slot="header-start" id="crumbs" class="hide-sm"></uwc-breadcrumb>
        <uwc-tag slot="header-start" class="hide-sm" value="Draft" severity="warning" dot rounded></uwc-tag>
        <uwc-selectbutton slot="header-center" id="doc-mode-select" size="small" label="Document mode"></uwc-selectbutton>
        <uwc-button slot="header-end" id="undo-btn" variant="secondary" text icon-only size="small" icon="arrow-counterclockwise" ariaLabel="Undo"
          @uwc-click=${() => c.doUndo()}></uwc-button>
        <uwc-button slot="header-end" id="redo-btn" variant="secondary" text icon-only size="small" icon="arrow-clockwise" ariaLabel="Redo"
          @uwc-click=${() => c.doRedo()}></uwc-button>
        <uwc-button slot="header-end" class="hide-sm" variant="secondary" outline size="small" icon="play-circle" label="Present"
          @uwc-click=${() => c.present()}></uwc-button>
        <uwc-splitbutton slot="header-end" id="btn-export" class="hide-sm" size="small" label="Export" icon="download"></uwc-splitbutton>

        <div id="workspace">
          <uwc-splitter id="main" state-key="bc-split">
            <uwc-splitter-panel id="editor-panel" size="34" min-size="22">
              <!-- Format bar: quick formatting + the Insert menu -->
              <uwc-toolbar class="fmt-bar" aria-label="Formatting">
                <span slot="start" class="grp-inline">
                  <uwc-button variant="secondary" text icon-only size="small" icon="type-h1" ariaLabel="Heading" @uwc-click=${() => c.ins('h1')}></uwc-button>
                  <uwc-button variant="secondary" text icon-only size="small" icon="type-bold" ariaLabel="Bold" @uwc-click=${() => c.ins('bold')}></uwc-button>
                  <uwc-button variant="secondary" text icon-only size="small" icon="type-italic" ariaLabel="Italic" @uwc-click=${() => c.ins('italic')}></uwc-button>
                  <uwc-button variant="secondary" text icon-only size="small" icon="table" ariaLabel="Table" @uwc-click=${() => c.ins('table')}></uwc-button>
                  <uwc-button variant="secondary" text icon-only size="small" icon="image" ariaLabel="Insert image" @uwc-click=${() => c.openModal('img-modal')}></uwc-button>
                </span>
                <span slot="end" class="grp-inline">
                  <uwc-menu id="menu-layout" placement="bottom-start">
                    <uwc-button slot="trigger" id="btn-layout" variant="secondary" outline size="small" icon="plus-square"
                      label=${this.narrow ? '' : 'Insert'} ?icon-only=${this.narrow} aria-label="Insert block"></uwc-button>
                  </uwc-menu>
                  <uwc-menu id="menu-page" placement="bottom-end">
                    <uwc-button slot="trigger" id="btn-page" variant="secondary" text icon-only size="small" icon="three-dots" aria-label="More page options"></uwc-button>
                  </uwc-menu>
                </span>
              </uwc-toolbar>
              <!-- Native textarea: the controller needs selection APIs for snippet insertion -->
              <textarea id="editor" spellcheck="false" aria-label="Markdown source"
                placeholder="Start writing your book…&#10;Use the toolbar above or load a sample to see all available syntax."></textarea>
            </uwc-splitter-panel>

            <uwc-splitter-panel id="preview-panel" size="38" min-size="25">
              <div class="pv-head">
                <span class="panel-label">Preview</span>
                <uwc-tag id="pv-info" value="A4 · 1 page" severity="secondary" size="small"></uwc-tag>
                <uwc-selectbutton id="preview-mode" class="pv-mode" size="small" label="Preview style"></uwc-selectbutton>
              </div>
              <div id="preview-scroll"></div>
            </uwc-splitter-panel>

            <uwc-splitter-panel id="inspector-panel" size="28" min-size="20">
              <bc-inspector id="inspector"></bc-inspector>
            </uwc-splitter-panel>
          </uwc-splitter>
        </div>

        <uwc-toast id="app-toast" position="bottom-center" life="3000"></uwc-toast>
        <bc-dialogs></bc-dialogs>

        <uwc-dialog id="outline-dialog" header="Outline" description="Jump to any heading in your document." width="min(460px, 94vw)">
          ${this.outline.length ? html`
            <uwc-stack gap="xs">
              ${this.outline.map((h) => html`
                <uwc-button fluid variant="secondary" text size="small" icon=${h.level === 1 ? 'type-h1' : h.level === 2 ? 'type-h2' : 'type-h3'}
                  label=${h.text} style=${`--uwc-button-justify:flex-start;padding-left:${(h.level - 1) * 0.9}rem`}
                  @uwc-click=${() => this.gotoHeading(h.line)}></uwc-button>`)}
            </uwc-stack>`
            : html`<uwc-empty compact icon="list-nested" heading="No headings yet" description="Start a line with # to add a chapter or section."></uwc-empty>`}
        </uwc-dialog>

        <!-- Phones: Design sheet (document mode + the inspector, moved in by placeInspector) -->
        <uwc-drawer id="design-sheet" position="bottom" sheet closable close-on-outside-click header="Design">
          <uwc-stack gap="md">
            <uwc-selectbutton id="m-doc-mode" fluid size="small" label="Document mode" .options=${DOC_MODE_OPTIONS}
              @uwc-change=${(e: Event) => { const v = (e as CustomEvent<{ value: DocMode }>).detail.value; if (v) c.setDocMode(v); }}></uwc-selectbutton>
            <div id="design-body"></div>
          </uwc-stack>
        </uwc-drawer>

        <!-- Phones: Export sheet (the header split button's actions, plus Present) -->
        <uwc-drawer id="export-sheet" position="bottom" sheet closable close-on-outside-click header="Export your book">
          <uwc-stack gap="sm">
            <uwc-button fluid size="large" icon="file-earmark-pdf" label="PDF · print-ready" @uwc-click=${() => this.fromSheet(() => c.showPrintTip())}></uwc-button>
            <uwc-button fluid size="large" variant="secondary" outline icon="book" label="EPUB e-book" @uwc-click=${() => this.fromSheet(() => void c.exportAs('epub'))}></uwc-button>
            <uwc-button fluid size="large" variant="secondary" outline icon="code-slash" label="HTML page" @uwc-click=${() => this.fromSheet(() => void c.exportAs('html'))}></uwc-button>
            <uwc-button fluid variant="secondary" text icon="play-circle" label="Present full-screen" @uwc-click=${() => this.fromSheet(() => { c.switchMobileTab('preview'); c.present(); })}></uwc-button>
          </uwc-stack>
        </uwc-drawer>

        <!-- Status bar -->
        <span slot="status-start" id="statusbar">
          <span id="sb-words">0 words</span><span id="sb-pages">1 page</span><span id="sb-read">≈ 1 min read</span>
          <span id="status-msg"></span>
        </span>
        <uwc-tag slot="status-end" value="Saved locally" severity="success" dot size="small"></uwc-tag>
      </tools-frame>
    `;
  }
}

customElements.define('bc-app', BcApp);
