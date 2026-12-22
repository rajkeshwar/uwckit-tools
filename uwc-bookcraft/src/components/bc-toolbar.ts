// ═══════════════════════════════════════════════════════════════
//  <bc-toolbar> — headless wiring for the controls <bc-app> slots into
//  the shared <tools-frame> (header: mode select, theme, page setup,
//  export) and the editor's format bar (Format / Callouts / Layout /
//  Page menus). Binds data + events by id; the markup lives in bc-app.
// ═══════════════════════════════════════════════════════════════
import { LitElement, nothing, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { DOC_MODE_OPTIONS, THEME_LABELS, type BookTheme, type DocMode, type MenuItem } from '../core/types.js';
import './bc-page-settings.js';

interface UwcMenu extends HTMLElement { items: MenuItem[]; }
interface UwcSelect extends HTMLElement { options: unknown[]; value: unknown; }

export class BcToolbar extends LitElement {
  createRenderRoot(): HTMLElement { return this; }
  render(): TemplateResult | typeof nothing { return nothing; }

  firstUpdated(): void {
    void this.wireMenus();
    void this.wireModeSelect();
    void this.wireHeader();
  }

  /** Called by the controller when the document mode changes. */
  applyMode(mode: DocMode): void {
    this.setLayoutMenu(mode);
  }

  private async wireMenus(): Promise<void> {
    await customElements.whenDefined('uwc-menu');
    const c = controller;
    const set = (id: string, items: MenuItem[]) => {
      const m = document.querySelector('#' + id) as UwcMenu | null;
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

    this.setLayoutMenu(controller.docMode);
  }

  /** Populate the mode-aware structural-insert menu + its button label. */
  private setLayoutMenu(mode: DocMode): void {
    const c = controller;
    const btn = document.querySelector('#btn-layout');
    const menu = document.querySelector('#menu-layout') as UwcMenu | null;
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
    const sel = document.querySelector('#doc-mode-select') as UwcSelect | null;
    if (!sel) return;
    sel.options = DOC_MODE_OPTIONS;
    sel.value = controller.docMode;
    sel.addEventListener('uwc-change', (e) => {
      const v = (e as CustomEvent<{ value: DocMode }>).detail.value;
      if (v) controller.setDocMode(v);
    });
  }

  /** Header controls: theme, preview mode, mobile pane switch and the Export split button. */
  private async wireHeader(): Promise<void> {
    await Promise.all(['uwc-dropdown', 'uwc-selectbutton', 'uwc-splitbutton'].map((t) => customElements.whenDefined(t)));
    const c = controller;
    const q = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;

    const theme = q<HTMLElement & { options: unknown[]; value: unknown }>('theme-select');
    if (theme) {
      theme.options = (Object.keys(THEME_LABELS) as BookTheme[]).map((k) => ({ label: THEME_LABELS[k], value: k }));
      theme.value = c.theme;
      theme.addEventListener('uwc-change', (e) => {
        const v = (e as CustomEvent<{ value: BookTheme }>).detail.value;
        if (v && v !== c.theme) c.setTheme(v);
      });
    }

    const prev = q<UwcSelect>('preview-mode');
    if (prev) {
      prev.options = [{ label: 'Book', value: 'book' }, { label: 'Plain', value: 'plain' }];
      prev.value = c.previewMode;
      prev.addEventListener('uwc-change', (e) => {
        const v = (e as CustomEvent<{ value: 'book' | 'plain' }>).detail.value;
        if (v) c.setPreviewMode(v);
      });
    }

    const pane = q<UwcSelect>('mobile-pane');
    if (pane) {
      pane.options = [{ label: 'Editor', value: 'editor', icon: 'pencil' }, { label: 'Preview', value: 'preview', icon: 'eye' }];
      pane.value = 'editor';
      pane.addEventListener('uwc-change', (e) => {
        const v = (e as CustomEvent<{ value: 'editor' | 'preview' }>).detail.value;
        if (v) c.switchMobileTab(v);
      });
    }

    const exp = q<HTMLElement & { items: MenuItem[] }>('btn-export');
    if (exp) {
      exp.items = [
        { label: 'PDF (print)', icon: 'file-earmark-pdf', command: () => c.showPrintTip() },
        { label: 'HTML',        icon: 'code-slash',       command: () => void c.exportAs('html') },
        { label: 'EPUB',        icon: 'book',             command: () => void c.exportAs('epub') },
      ];
      exp.addEventListener('uwc-click', () => c.showPrintTip());
      exp.addEventListener('uwc-item-select', (e) => (e as CustomEvent<{ item: MenuItem }>).detail.item?.command?.());
    }
  }
}

customElements.define('bc-toolbar', BcToolbar);
