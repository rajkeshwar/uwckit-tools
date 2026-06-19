// ═══════════════════════════════════════════════════════════════
//  <bc-toolbar> — the desktop top toolbar: brand, format / callout
//  menus, a centered Book/Question/Notes mode select, the mode-aware
//  "Layout / Question / Insert" menu, theme overlay + page settings,
//  undo/redo, export menu and the dark-mode toggle. Light DOM.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { DOC_MODE_OPTIONS, type DocMode, type MenuItem } from '../core/types.js';
import './bc-page-settings.js';

interface UwcMenu extends HTMLElement { items: MenuItem[]; }
interface UwcSelect extends HTMLElement { options: unknown[]; value: unknown; }

export class BcToolbar extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  firstUpdated(): void {
    void this.wireMenus();
    void this.wireModeSelect();
    void this.wireToggle();
  }

  /** Called by the controller when the document mode changes. */
  applyMode(mode: DocMode): void {
    this.setLayoutMenu(mode);
  }

  private async wireMenus(): Promise<void> {
    await customElements.whenDefined('uwc-menu');
    const c = controller;
    const set = (id: string, items: MenuItem[]) => {
      const m = this.querySelector('#' + id) as UwcMenu | null;
      if (m) m.items = items;
    };

    set('menu-fmt', [
      { label: 'Bold',          icon: 'type-bold',          command: () => c.ins('bold') },
      { label: 'Italic',        icon: 'type-italic',        command: () => c.ins('italic') },
      { label: 'Strikethrough', icon: 'type-strikethrough', command: () => c.ins('strike') },
      { label: 'Inline Code',   icon: 'code',               command: () => c.ins('code') },
      { label: 'Highlight',     icon: 'highlighter',        command: () => c.ins('highlight') },
      { label: 'Keyboard Key',  icon: 'keyboard',           command: () => c.ins('kbd') },
      { separator: true },
      { label: 'H1 — Title',         command: () => c.ins('h1') },
      { label: 'H2 — Section',       command: () => c.ins('h2') },
      { label: 'H3 — Subsection',    command: () => c.ins('h3') },
      { label: 'H4 — Minor heading', command: () => c.ins('h4') },
      { separator: true },
      { label: 'Bullet List',     icon: 'list-ul',         command: () => c.ins('ul') },
      { label: 'Numbered List',   icon: 'list-ol',         command: () => c.ins('ol') },
      { label: 'Blockquote',      icon: 'blockquote-left', command: () => c.ins('quote') },
      { label: 'Table',           icon: 'table',           command: () => c.ins('table') },
      { label: 'Code Block',      icon: 'code-slash',      command: () => c.ins('codeblock') },
      { label: 'Horizontal Rule', icon: 'dash-lg',         command: () => c.ins('hr') },
    ]);

    set('menu-call', [
      { label: 'Info Block',    icon: 'info-circle-fill',          command: () => c.ins('info') },
      { label: 'Warning Block', icon: 'exclamation-triangle-fill', command: () => c.ins('warning') },
      { label: 'Danger Block',  icon: 'x-circle-fill',             command: () => c.ins('danger') },
      { label: 'Tip Block',     icon: 'lightbulb-fill',            command: () => c.ins('tip') },
      { label: 'Note Block',    icon: 'pencil-fill',               command: () => c.ins('note') },
      { label: 'Sidebar Box',   icon: 'layout-sidebar',            command: () => c.ins('sidebar') },
    ]);

    set('menu-page', [
      { label: 'Page Header Image', icon: 'image-fill',   command: () => c.openModal('header-modal') },
      { label: 'Watermark Image',   icon: 'droplet-fill', command: () => c.openModal('watermark-modal') },
      { separator: true },
      { label: 'Load Sample',  icon: 'file-earmark-text', command: () => c.loadSample() },
      { label: 'Clear Editor', icon: 'trash', danger: true, command: () => c.clearEditor() },
    ]);

    set('menu-export', [
      { label: 'Export HTML', icon: 'code-slash',       command: () => void c.exportAs('html') },
      { label: 'Export PDF',  icon: 'file-earmark-pdf', command: () => c.showPrintTip() },
      { label: 'Export EPUB', icon: 'book',             command: () => void c.exportAs('epub') },
    ]);

    this.setLayoutMenu(controller.docMode);
  }

  /** Populate the mode-aware structural-insert menu + its button label. */
  private setLayoutMenu(mode: DocMode): void {
    const c = controller;
    const btn = this.querySelector('#btn-layout');
    const menu = this.querySelector('#menu-layout') as UwcMenu | null;
    if (!menu) return;

    const mermaid: MenuItem = { label: 'Mermaid Diagram', icon: 'diagram-3', command: () => c.ins('mermaid') };

    if (mode === 'book') {
      btn?.setAttribute('label', 'Layout');
      btn?.setAttribute('icon', 'layout-text-sidebar');
      menu.items = [
        { label: 'Cover Page',        icon: 'journal-richtext', command: () => c.ins('cover') },
        { label: 'Table of Contents', icon: 'list-nested',      command: () => c.ins('toc') },
        { label: 'Chapter Break',     icon: 'book',             command: () => c.ins('chapter') },
        { label: 'Page Break',        icon: 'file-break',       command: () => c.ins('pagebreak') },
        { separator: true },
        { label: 'Two Columns',      icon: 'layout-split', command: () => c.ins('twocol') },
        { label: 'Figure + Caption', icon: 'image',        command: () => c.ins('figure') },
        mermaid,
      ];
    } else if (mode === 'notes') {
      btn?.setAttribute('label', 'Insert');
      btn?.setAttribute('icon', 'plus-square');
      menu.items = [
        { label: 'Two Columns',      icon: 'layout-split', command: () => c.ins('twocol') },
        { label: 'Figure + Caption', icon: 'image',        command: () => c.ins('figure') },
        { label: 'Divider',          icon: 'dash-lg',      command: () => c.ins('hr') },
        mermaid,
      ];
    } else {
      btn?.setAttribute('label', 'Question');
      btn?.setAttribute('icon', 'patch-question');
      menu.items = [
        { label: 'Paper Header',       icon: 'file-earmark-text', command: () => c.ins('paper') },
        { label: 'Section Heading',    icon: 'card-heading',      command: () => c.ins('section') },
        { label: 'Result Footer',      icon: 'card-checklist',    command: () => c.ins('result') },
        { separator: true },
        { label: 'Fill-in Blank',      icon: 'input-cursor',      command: () => c.ins('blank') },
        { label: 'Answer Lines',       icon: 'list-task',         command: () => c.ins('answer') },
        { label: 'Match the Following', icon: 'arrow-left-right',  command: () => c.ins('match') },
        { label: 'Math Sum',           icon: 'calculator',        command: () => c.ins('sum') },
        { label: 'Math Sums (row)',    icon: 'grid-3x3-gap',      command: () => c.ins('sums') },
        { label: 'Addition Pyramid',   icon: 'triangle-half',     command: () => c.ins('pyramid') },
        { label: 'Name the Shapes',    icon: 'triangle',          command: () => c.ins('shapes') },
        { label: 'Multiple Choice',    icon: 'ui-checks',         command: () => c.ins('mcq') },
        { separator: true },
        mermaid,
      ];
    }
  }

  private async wireModeSelect(): Promise<void> {
    await customElements.whenDefined('uwc-selectbutton');
    const sel = this.querySelector('#doc-mode-select') as UwcSelect | null;
    if (!sel) return;
    sel.options = DOC_MODE_OPTIONS;
    sel.value = controller.docMode;
    sel.addEventListener('uwc-change', (e) => {
      const v = (e as CustomEvent<{ value: DocMode }>).detail.value;
      if (v) controller.setDocMode(v);
    });
  }

  private async wireToggle(): Promise<void> {
    await customElements.whenDefined('uwc-toggleswitch');
    const toggle = this.querySelector('#dark-toggle');
    toggle?.addEventListener('uwc-change', (e) => {
      controller.setDark((e as CustomEvent<{ checked: boolean }>).detail.checked);
    });
  }

  render(): TemplateResult {
    const c = controller;
    return html`
      <div id="tb">
        <div class="brand">
          <uwc-icon name="book-half" size="22px" color="#c9a84c"></uwc-icon>
          <span class="brand-name">BookCraft</span>
        </div>

        <uwc-button size="small" outline id="ai-guide-btn" label="AI Guide" icon="stars" icon-pos="left"
          @click=${() => c.openModal('ai-guide-modal')} title="How to use AI to generate books"></uwc-button>

        <div class="sep"></div>

        <uwc-button size="small" id="btn-fmt" label="Format" icon="type" icon-pos="left" text></uwc-button>
        <uwc-menu id="menu-fmt" trigger-id="btn-fmt"></uwc-menu>

        <uwc-button size="small" id="btn-call" label="Callouts" icon="info-circle" icon-pos="left" text></uwc-button>
        <uwc-menu id="menu-call" trigger-id="btn-call"></uwc-menu>

        <uwc-button size="small" id="btn-layout" label="Layout" icon="layout-text-sidebar" icon-pos="left" text></uwc-button>
        <uwc-menu id="menu-layout" trigger-id="btn-layout"></uwc-menu>

        <uwc-button size="small" label="Image" icon="image" icon-pos="left"
          @click=${() => c.openModal('img-modal')} variant="success" text></uwc-button>

        <div class="sep"></div>

        <uwc-button size="small" id="btn-page" label="Page Setup" icon="file-earmark" icon-pos="left" text></uwc-button>
        <uwc-menu id="menu-page" trigger-id="btn-page"></uwc-menu>

        <uwc-overlay id="overlay-theme" placement="bottom-start">
          <uwc-button size="small" slot="trigger" label="Classic" id="theme-label-btn" icon="sun" icon-pos="left" text></uwc-button>
          <div slot="content" style="padding:12px;min-width:260px">
            <div style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.07em;margin-bottom:8px">Book Themes</div>
            <div class="theme-opt active" id="t-classic" @click=${() => c.setTheme('classic')}>
              <div class="swatch"><div class="sw-a" style="background:#fffdf8"></div><div class="sw-b" style="background:#1a2744"></div></div>
              <div><div style="font-weight:600">Classic Book</div><div style="font-size:10px;color:var(--muted)">Crimson Pro · warm paper · serif elegance</div></div>
            </div>
            <div class="theme-opt" id="t-handwritten" @click=${() => c.setTheme('handwritten')}>
              <div class="swatch"><div class="sw-a" style="background:#fefcf5"></div><div class="sw-b" style="background:#5a3820"></div></div>
              <div><div style="font-weight:600;font-family:'Caveat',cursive;font-size:14px">Handwritten</div><div style="font-size:10px;color:var(--muted)">Kalam + Caveat · warm paper · handwritten</div></div>
            </div>
            <div class="theme-opt" id="t-modern" @click=${() => c.setTheme('modern')}>
              <div class="swatch"><div class="sw-a" style="background:#f8fafc"></div><div class="sw-b" style="background:#1e40af"></div></div>
              <div><div style="font-weight:600">Modern Clean</div><div style="font-size:10px;color:var(--muted)">Sora · clean white · blue accents</div></div>
            </div>
            <div class="theme-opt" id="t-academic" @click=${() => c.setTheme('academic')}>
              <div class="swatch"><div class="sw-a" style="background:#fdf7ef"></div><div class="sw-b" style="background:#b8860b"></div></div>
              <div><div style="font-weight:600">Dark Academic</div><div style="font-size:10px;color:var(--muted)">Fraunces · parchment · ornamental</div></div>
            </div>
            <div style="height:1px;background:var(--border);margin:8px 0"></div>
            <div style="font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.07em;margin-bottom:4px">Page Settings</div>
            <bc-page-settings id="page-settings-ctrl"></bc-page-settings>
          </div>
        </uwc-overlay>

        <div class="sep"></div>

        <div class="undo-redo">
          <uwc-button size="small" id="undo-btn" icon="arrow-counterclockwise" icon-only
            @click=${() => c.doUndo()} title="Undo (Ctrl+Z)" style="opacity:.35"></uwc-button>
          <uwc-button size="small" id="redo-btn" icon="arrow-clockwise" icon-only
            @click=${() => c.doRedo()} title="Redo (Ctrl+Y)" style="opacity:.35"></uwc-button>
        </div>

        <!-- Centered document-mode select: Book / Question / Notes -->
        <div class="tb-spacer"></div>
        <uwc-selectbutton id="doc-mode-select" size="sm" label="Document mode"></uwc-selectbutton>
        <div class="tb-spacer"></div>

        <uwc-button size="small" id="btn-export" label="Export" icon="download" icon-pos="left" variant="info"></uwc-button>
        <uwc-menu id="menu-export" trigger-id="btn-export"></uwc-menu>

        <uwc-toggleswitch size="small" id="dark-toggle" checked label="Dark"></uwc-toggleswitch>
      </div>
    `;
  }
}

customElements.define('bc-toolbar', BcToolbar);
