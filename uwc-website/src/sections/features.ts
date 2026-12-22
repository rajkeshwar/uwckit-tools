import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { APPS } from '../data/apps.js';
import './feature-section.js';

@customElement('website-features')
export class WebsiteFeatures extends LitElement {
  static override styles = css`
    :host { display: block; }
  `;

  override render() {
    return html`
      ${APPS.map((app, i) => html`
        <website-feature-section
          id=${app.id}
          .app=${app}
          ?flip=${i % 2 !== 0}
          ?alt=${i % 2 !== 0}
        ></website-feature-section>
      `)}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-features': WebsiteFeatures;
  }
}
