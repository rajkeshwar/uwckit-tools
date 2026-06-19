// ═══════════════════════════════════════════════════════════════
//  <rf-header> — the desktop header. A flex bar holding: the
//  uwc-menubar (brand + Template / File / Photo / Export menus) on
//  the left, a centered uwc-selectbutton mode switch (Resume / Bio
//  Data), and the quick Export dropdown + light/dark toggle on the
//  right. The Template menu and active checks follow the doc mode.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import {
  TEMPLATE_OPTIONS, BIODATA_TEMPLATE_OPTIONS, MODE_OPTIONS,
  type MenuItem, type DocMode,
} from '../core/types.js';

interface UwcMenubar extends HTMLElement { items: MenuItem[]; }
interface UwcMenu extends HTMLElement { items: MenuItem[]; }
interface UwcSelect extends HTMLElement { options: unknown[]; value: unknown; }

export class RfHeader extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  firstUpdated(): void {
    void this.wireMenubar();
    void this.wireModeSwitch();
    void this.wireExportMenu();
    void this.wireToggle();
  }

  /** Rebuild the menubar model (mode-aware templates + active checks). */
  refresh(): void {
    const bar = this.querySelector('#header-menu') as UwcMenubar | null;
    if (bar) bar.items = this.buildItems();
  }

  /** Reflect the active doc mode onto the select button. */
  syncMode(mode: DocMode): void {
    const sel = this.querySelector('#mode-switch') as UwcSelect | null;
    if (sel) sel.value = mode;
    this.refresh();
  }

  private async wireMenubar(): Promise<void> {
    await customElements.whenDefined('uwc-menubar');
    const bar = this.querySelector('#header-menu') as UwcMenubar | null;
    if (!bar) return;
    bar.items = this.buildItems();
    // Leaf items carry a `command`; menubar fires uwc-item-select on activation.
    bar.addEventListener('uwc-item-select', (e) => {
      const item = (e as CustomEvent<{ item: MenuItem }>).detail.item;
      item?.command?.();
    });
  }

  private async wireModeSwitch(): Promise<void> {
    await customElements.whenDefined('uwc-selectbutton');
    const sel = this.querySelector('#mode-switch') as UwcSelect | null;
    if (!sel) return;
    sel.options = MODE_OPTIONS;
    sel.value = controller.docMode;
    sel.addEventListener('uwc-change', (e) => {
      const v = (e as CustomEvent<{ value: DocMode }>).detail.value;
      if (v) controller.setDocMode(v);
    });
  }

  private async wireExportMenu(): Promise<void> {
    await customElements.whenDefined('uwc-menu');
    const m = this.querySelector('#menu-export-quick') as UwcMenu | null;
    if (!m) return;
    const c = controller;
    m.items = [
      { label: 'Export PDF (Print)', icon: 'file-earmark-pdf',  command: () => void c.exportAs('pdf') },
      { label: 'Export DOCX',        icon: 'file-earmark-word', command: () => void c.exportAs('docx') },
    ];
  }

  private async wireToggle(): Promise<void> {
    await customElements.whenDefined('uwc-toggleswitch');
    const toggle = this.querySelector('#dark-toggle') as (HTMLElement & { checked?: boolean }) | null;
    if (!toggle) return;
    toggle.checked = controller.isDark;
    toggle.addEventListener('uwc-change', (e) => {
      controller.setDark((e as CustomEvent<{ checked: boolean }>).detail.checked);
    });
  }

  /** Build the menubar model for the current doc mode. */
  private buildItems(): MenuItem[] {
    const c = controller;
    return [
      { label: 'Template', icon: 'palette', items: this.templateItems() },
      {
        label: 'File', icon: 'file-earmark',
        items: [
          { label: 'Add Photo',    icon: 'camera',            command: () => c.pickPhoto() },
          { label: 'Remove Photo', icon: 'person-x',          command: () => c.removePhoto() },
          { separator: true },
          { label: 'Load Sample',  icon: 'file-earmark-text', command: () => c.loadSample() },
          { label: 'Clear Editor', icon: 'trash',             command: () => c.clearEditor() },
        ],
      },
      {
        label: 'Export', icon: 'download',
        items: [
          { label: 'Export PDF (Print)', icon: 'file-earmark-pdf',  command: () => void c.exportAs('pdf') },
          { label: 'Export DOCX',        icon: 'file-earmark-word', command: () => void c.exportAs('docx') },
          { separator: true },
          {
            label: c.docMode === 'biodata' ? 'Export HTML' : 'Export Markdown',
            icon: 'markdown', command: () => void c.exportAs('md'),
          },
        ],
      },
    ];
  }

  /** The Template submenu — resume designs or biodata frames per mode. */
  private templateItems(): MenuItem[] {
    const c = controller;
    if (c.docMode === 'biodata') {
      return BIODATA_TEMPLATE_OPTIONS.map((o) => ({
        label: o.label,
        icon: o.value === c.currentBio ? 'check2' : o.icon,
        command: () => c.setBiodataTemplate(o.value),
      }));
    }
    const item = (group: 'Professional' | 'Fancy'): MenuItem[] =>
      TEMPLATE_OPTIONS.filter((o) => o.group === group).map((o) => ({
        label: o.label,
        icon: o.value === c.currentTpl ? 'check2' : o.icon,
        command: () => c.setTemplate(o.value),
      }));
    return [...item('Professional'), { separator: true }, ...item('Fancy')];
  }

  render(): TemplateResult {
    return html`
      <uwc-menubar id="header-menu" aria-label="ResumeForge">
        <!-- start: brand + document-mode switch -->
        <div slot="start" class="brand-group">
          <div class="brand">
            <div class="logo-mark">RF</div>
            ResumeForge
          </div>
          
        </div>

        <!-- end: mode switch, export dropdown, light/dark toggle -->
        <div slot="end" class="hdr-actions">
          <uwc-selectbutton id="mode-switch" size="sm"
            label="Document mode"></uwc-selectbutton>

          <!-- Quick Export dropdown -->
          <uwc-button size="small" variant="info" id="btn-export-quick"
            label="Export" icon="download" icon-pos="left" title="Export PDF or DOCX"></uwc-button>
          <uwc-menu id="menu-export-quick" trigger-id="btn-export-quick" placement="bottom-end"></uwc-menu>

          <!-- Light / dark toggle -->
          <uwc-toggleswitch size="small" id="dark-toggle" checked label="Dark"
            title="Toggle light / dark mode"></uwc-toggleswitch>
        </div>
      </uwc-menubar>
    `;
  }
}

customElements.define('rf-header', RfHeader);
