import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';

/**
 * `<ps-collapsible-sidebar>` — sidebar wrapper that collapses on mobile.
 *
 * On desktop (≥768px): always expanded, toggle button hidden.
 * On mobile (<768px):  shows a "⚙ Controls ▾" header; tap to collapse/expand.
 *
 * Usage:
 *   <ps-collapsible-sidebar>
 *     <div class="section">…</div>
 *     …
 *   </ps-collapsible-sidebar>
 */
@customElement('ps-collapsible-sidebar')
export class PsCollapsibleSidebar extends LitElement {
  @state() private _collapsed = false;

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

    /* Toggle button — desktop: hidden */
    .toggle {
      display: none;
      align-items: center;
      justify-content: space-between;
      padding: 0.65rem 1rem;
      font-size: 0.75rem;
      font-weight: 600;
      cursor: pointer;
      background: var(--uwc-surface-sunken);
      border-bottom: 1px solid var(--uwc-border);
      color: var(--uwc-text);
      user-select: none;
      flex-shrink: 0;
    }
    .toggle:hover { background: var(--uwc-border); }

    .arrow {
      font-size: 0.8rem;
      transition: transform 0.2s;
      display: inline-block;
    }
    .arrow.rotated { transform: rotate(-90deg); }

    /* Content slot wrapper */
    .content {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .content.collapsed { display: none; }

    /* Mobile overrides */
    @media (max-width: 767px) {
      :host {
        border-right: none;
        border-bottom: 1px solid var(--uwc-border);
        overflow: visible;
        max-height: none;
      }
      .toggle { display: flex; }
      .content { overflow: visible; }
    }
  `;

  render() {
    return html`
      <div class="toggle" @click=${this._toggle}>
        <span><uwc-icon name="sliders"></uwc-icon> Controls</span>
        <uwc-icon class="arrow ${this._collapsed ? 'rotated' : ''}" name="chevron-down"></uwc-icon>
      </div>
      <div class="content ${this._collapsed ? 'collapsed' : ''}">
        <slot></slot>
      </div>
    `;
  }

  private _toggle() {
    this._collapsed = !this._collapsed;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'ps-collapsible-sidebar': PsCollapsibleSidebar; }
}
