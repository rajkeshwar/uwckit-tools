import { LitElement, html, css, type TemplateResult } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { engine } from '../core/engine.js';
import { TAB } from './ps-tabbar.js';

const PHONE = '(max-width: 768px)';

type Drawer = HTMLElement & { show(): void; hide(): void; open: boolean };

/**
 * `<ps-collapsible-sidebar>` — the tool's control column.
 *
 * Desktop: a scrolling column to the right of the stage.
 * Phones: the same controls in a bottom "peek" sheet (`uwc-drawer`, no dim) so
 * the photo stays visible above while you tweak it. `ps-app`'s dock opens it
 * with `toggle()`; the sections stay slotted, so tool state is untouched.
 */
@customElement('ps-collapsible-sidebar')
export class PsCollapsibleSidebar extends LitElement {
  @state() private _narrow = false;
  private readonly _mq = window.matchMedia(PHONE);
  private readonly _onMq = (): void => { this._narrow = this._mq.matches; };

  static styles = css`
    :host {
      display: flex;
      flex-direction: column;
      background: var(--uwc-surface);
      border-right: 1px solid var(--uwc-border);
      overflow-y: auto;
      overflow-x: hidden;
    }
    :host::-webkit-scrollbar { width: 4px; }
    :host::-webkit-scrollbar-track { background: transparent; }
    :host::-webkit-scrollbar-thumb { background: var(--uwc-border); border-radius: 4px; }
    .content { display: flex; flex-direction: column; }

    :host([narrow]) { border: 0; overflow: visible; background: none; }
    /* No dim: the photo stays readable above the sheet (the drawer's no-modal
       backdrop rule loses on specificity, so set the token directly). */
    uwc-drawer { --uwc-drawer-backdrop: transparent; --uwc-drawer-content-padding: 0 0 calc(.75rem + env(safe-area-inset-bottom, 0px)); }
    /* Cap the sheet so the photo above stays in view while adjusting. */
    .sheet-body { max-height: 46dvh; overflow-y: auto; overscroll-behavior: contain; padding-top: .25rem; }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    this._narrow = this._mq.matches;
    this._mq.addEventListener('change', this._onMq);
  }
  disconnectedCallback(): void {
    this._mq.removeEventListener('change', this._onMq);
    super.disconnectedCallback();
  }

  protected updated(): void { this.toggleAttribute('narrow', this._narrow); }

  private get _sheet(): Drawer | null { return this.renderRoot.querySelector('uwc-drawer') as Drawer | null; }

  /** Open / close the phone sheet (no-op on desktop, where controls are always shown). */
  async toggle(force?: boolean): Promise<void> {
    this.requestUpdate(); // refresh the sheet title for the tool that is now active
    await this.updateComplete;
    const d = this._sheet;
    if (!d) return;
    if (force ?? !d.open) d.show(); else d.hide();
  }

  render(): TemplateResult {
    if (!this._narrow) return html`<div class="content"><slot></slot></div>`;
    const tab = TAB[engine.state.activeTab];
    return html`
      <uwc-drawer position="bottom" sheet closable close-on-outside-click .modal=${false}
        header=${tab ? `${tab.label} controls` : 'Controls'}>
        <div class="sheet-body"><slot></slot></div>
      </uwc-drawer>`;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'ps-collapsible-sidebar': PsCollapsibleSidebar; }
}
