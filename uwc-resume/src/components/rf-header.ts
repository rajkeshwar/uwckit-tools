// ═══════════════════════════════════════════════════════════════
//  <rf-header> — headless wiring for the header controls that
//  <rf-app> slots into the shared <tools-frame>: the Résumé / Bio Data
//  mode switch, the Template + File menus and the Export split button.
//  The markup lives in rf-app (slot attributes must be direct children
//  of the frame); this element only binds data + events by id and keeps
//  the template menu / mode in sync with the controller.
// ═══════════════════════════════════════════════════════════════
import { LitElement, type TemplateResult, nothing } from 'lit';
import { controller } from '../core/controller.js';
import {
  TEMPLATE_OPTIONS, BIODATA_TEMPLATE_OPTIONS, MODE_OPTIONS,
  type MenuItem, type DocMode,
} from '../core/types.js';

interface UwcMenu extends HTMLElement { items: MenuItem[]; }
interface UwcSelect extends HTMLElement { options: unknown[]; value: unknown; }
interface UwcSplit extends HTMLElement { items: MenuItem[]; }

const byId = <T extends HTMLElement>(id: string): T | null => document.getElementById(id) as T | null;

export class RfHeader extends LitElement {
  createRenderRoot(): HTMLElement { return this; }
  render(): TemplateResult | typeof nothing { return nothing; }

  firstUpdated(): void { void this.wire(); }

  /** Rebuild the mode-aware menus. */
  refresh(): void {
    const tpl = byId<UwcSelect>('tpl-select');
    if (tpl) {
      const bio = controller.docMode === 'biodata';
      tpl.options = (bio ? BIODATA_TEMPLATE_OPTIONS : TEMPLATE_OPTIONS).map((o) => ({ label: o.label, value: o.value }));
      tpl.value = bio ? controller.currentBio : controller.currentTpl;
    }
    const exp = byId<UwcSplit>('btn-export');
    if (exp) exp.items = this.exportItems();
  }

  /** Reflect the active doc mode onto the select button. */
  syncMode(mode: DocMode): void {
    const sel = byId<UwcSelect>('mode-switch');
    if (sel) sel.value = mode;
    const msel = byId<UwcSelect>('m-mode-switch');
    if (msel) msel.value = mode;
    // The phone dock swaps ATS for Photo in Bio Data mode.
    (document.querySelector('rf-app') as (HTMLElement & { requestUpdate?: () => void }) | null)?.requestUpdate?.();
    this.refresh();
  }

  private async wire(): Promise<void> {
    await Promise.all(['uwc-dropdown', 'uwc-selectbutton', 'uwc-splitbutton'].map((t) => customElements.whenDefined(t)));
    const c = controller;

    const sel = byId<UwcSelect>('mode-switch');
    if (sel) {
      sel.options = MODE_OPTIONS;
      sel.value = c.docMode;
      sel.addEventListener('uwc-change', (e) => {
        const v = (e as CustomEvent<{ value: DocMode }>).detail.value;
        if (v) c.setDocMode(v);
      });
    }

    byId<UwcSelect>('tpl-select')?.addEventListener('uwc-change', (e) => {
      const v = (e as CustomEvent<{ value: string }>).detail.value;
      if (!v) return;
      if (c.docMode === 'biodata') c.setBiodataTemplate(v as never); else c.setTemplate(v as never);
    });

    const exp = byId<UwcSplit>('btn-export');
    exp?.addEventListener('uwc-click', () => void c.exportAs('pdf'));
    exp?.addEventListener('uwc-item-select', (e) => {
      (e as CustomEvent<{ item: MenuItem }>).detail.item?.command?.();
    });
    this.refresh();
  }

  private exportItems(): MenuItem[] {
    const c = controller;
    return [
      { label: 'PDF (print)', icon: 'file-earmark-pdf',  command: () => void c.exportAs('pdf') },
      { label: 'Word (.doc)', icon: 'file-earmark-word', command: () => void c.exportAs('docx') },
      { separator: true },
      { label: c.docMode === 'biodata' ? 'HTML' : 'Markdown', icon: 'markdown', command: () => void c.exportAs('md') },
    ];
  }
}

customElements.define('rf-header', RfHeader);
