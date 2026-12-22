import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';

import './sections/site-header.js';
import './sections/hero.js';
import './sections/trust-bar.js';
import './sections/components-spotlight.js';
import './sections/overview.js';
import './sections/features.js';
import './sections/privacy.js';
import './sections/footer.js';

@customElement('uwc-website-app')
export class UwcWebsiteApp extends LitElement {
  static override styles = css`
    :host {
      display: block;
      min-height: 100vh;
      --uwc-container-max-width: 1200px;
      --uwc-container-px: 1.25rem;
    }

    @media (min-width: 768px) {
      :host {
        --uwc-container-px: 2rem;
      }
    }
  `;

  override render() {
    return html`
      <header><website-site-header></website-site-header></header>
      <main>
      <website-hero></website-hero>
      <website-trust-bar></website-trust-bar>
      <website-components-spotlight></website-components-spotlight>
      <website-overview></website-overview>
      <website-features></website-features>
      <website-privacy></website-privacy>
      </main>
      <website-footer></website-footer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'uwc-website-app': UwcWebsiteApp;
  }
}
