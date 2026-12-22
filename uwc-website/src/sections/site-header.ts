import { LitElement, html, css, svg } from 'lit';
import { customElement } from 'lit/decorators.js';
import { NAV } from '../data/nav.js';
import { scrollToSection } from '../utils/scroll.js';

const logoMark = svg`
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"
       width="32" height="32" aria-hidden="true">
    <rect width="40" height="40" rx="10" fill="#6366f1"/>
    <path d="M12 10 L12 24 A8 8 0 0 1 28 24 L28 10"
          stroke="white" stroke-width="4" stroke-linecap="round" fill="none"/>
  </svg>`;

@customElement('website-site-header')
export class WebsiteSiteHeader extends LitElement {
  static override styles = css`
    :host {
      display: block;
      --uwc-menubar-padding: 0.75rem 1rem;
    }

    @media (min-width: 768px) {
      :host {
        --uwc-menubar-padding: 0.75rem 2.5rem;
      }
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .brand-name {
      font-size: 1.375rem;
      font-weight: 900;
      letter-spacing: -0.03em;
      line-height: 1;
    }
  `;

  override render() {
    return html`
      <uwc-menubar
        .items=${NAV}
        aria-label="Main navigation">
        <span slot="start" class="brand">
          ${logoMark}
          <span class="brand-name">
            UWC<span style="color:var(--uwc-primary-color,#6366f1)">kit</span>
          </span>
        </span>
        <span slot="end">
          <uwc-button variant="primary" icon="arrow-right" icon-pos="right" rounded
            @click=${() => scrollToSection('tools')}>Explore all tools</uwc-button>
        </span>
      </uwc-menubar>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-site-header': WebsiteSiteHeader;
  }
}
