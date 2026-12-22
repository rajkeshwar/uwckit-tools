import { LitElement, html, css, svg } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import { NAV } from '../data/nav.js';
import { scrollToSection } from '../utils/scroll.js';

const logoMark = svg`
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg"
       width="32" height="32" aria-hidden="true">
    <rect width="40" height="40" rx="10" style="fill:var(--uwc-color-primary)"/>
    <path d="M12 10 L12 24 A8 8 0 0 1 28 24 L28 10"
          style="stroke:var(--uwc-on-primary)" stroke-width="4" stroke-linecap="round" fill="none"/>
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

    .end { display: inline-flex; align-items: center; gap: 0.5rem; }

    .brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .brand-name {
      font-size: 1.375rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      font-family: var(--uwc-font-display);
      line-height: 1;
    }
  `;

  @state() private dark = false;

  override firstUpdated(): void {
    let saved: string | null = null;
    try { saved = localStorage.getItem('uwckit-scheme'); } catch { /* noop */ }
    this.dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private toggleScheme(): void {
    this.dark = !this.dark;
    document.documentElement.dataset.uwcColorScheme = this.dark ? 'dark' : 'light';
    try { localStorage.setItem('uwckit-scheme', this.dark ? 'dark' : 'light'); } catch { /* noop */ }
  }

  override render() {
    return html`
      <uwc-menubar
        .items=${NAV}
        aria-label="Main navigation">
        <span slot="start" class="brand">
          ${logoMark}
          <span class="brand-name">
            UWC<span style="color:var(--uwc-color-primary)">kit</span>
          </span>
        </span>
        <span slot="end" class="end">
          <uwc-button variant="secondary" text icon-only rounded icon=${this.dark ? 'sun' : 'moon'}
            aria-label=${this.dark ? 'Switch to light mode' : 'Switch to dark mode'} @click=${() => this.toggleScheme()}></uwc-button>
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
