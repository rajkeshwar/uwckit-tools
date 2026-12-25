import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { engine } from '../core/engine.js';

/** Short tab labels / icons, matching the Lumen proposal's right-panel tabs. */
export const TAB: Record<string, { label: string; icon: string }> = {
  'bg-studio':      { label: 'Background', icon: 'image' },
  'smart-crop':     { label: 'Crop',       icon: 'crop' },
  enhance:          { label: 'Enhance',    icon: 'magic' },
  'passport-print': { label: 'Print',      icon: 'printer' },
};

/**
 * `<ps-tabbar>` — the card-variant `uwc-tabs` rail that heads the right-hand
 * panel (Background · Crop · Enhance · Print). Header-only: it switches the
 * active tool, whose controls render beneath it.
 */
@customElement('ps-tabbar')
export class PsTabbar extends LitElement {
  static styles = css`:host { display: block; padding: 1rem 1rem .25rem; --uwc-tabs-tab-padding: .5rem .55rem; --uwc-tabs-tab-font-size: .8rem; }`;
  @state() private _active = engine.state.activeTab;
  private readonly _onTab = ({ tabId }: { tabId: string }) => { this._active = tabId; };

  connectedCallback(): void { super.connectedCallback(); engine.bus.on('tab:switch', this._onTab); }
  disconnectedCallback(): void { engine.bus.off('tab:switch', this._onTab); super.disconnectedCallback(); }

  render() {
    return html`
      <uwc-tabs variant="card" scrollable .value=${this._active}
        @uwc-change=${(e: CustomEvent<{ value: string }>) => { if (e.detail.value && e.detail.value !== engine.state.activeTab) engine.switchTab(e.detail.value); }}>
        ${engine.getPlugins().map((p) => html`
          <uwc-tab-panel header=${TAB[p.id]?.label ?? p.label} value=${p.id} icon=${TAB[p.id]?.icon ?? p.icon}></uwc-tab-panel>`)}
      </uwc-tabs>`;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-tabbar': PsTabbar; } }
