import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { TRUST_ITEMS } from '../data/trust.js';

@customElement('website-trust-bar')
export class WebsiteTrustBar extends LitElement {
  static override styles = css`
    :host { display: block; }

    .trust-bar {
      padding: 1.125rem 0;
      background: var(--uwc-surface);
      border-bottom: 1px solid var(--uwc-border);
    }

    .trust-item {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.8125rem;
      font-weight: 600;
      color: var(--uwc-text-secondary);
      white-space: nowrap;
    }

    .trust-check {
      width: 16px; height: 16px;
      border-radius: 50%;
      background: var(--uwc-color-primary);
      color: var(--uwc-on-primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.55rem;
      font-weight: 900;
      flex-shrink: 0;
    }
  `;

  override render() {
    return html`
      <div class="trust-bar">
        <uwc-container>
          <uwc-stack direction="row" gap="lg" justify="center" wrap>
            ${TRUST_ITEMS.map(t => html`
              <div class="trust-item">
                <span class="trust-check"><uwc-icon name="check" size="10px" color="currentColor" aria-hidden="true"></uwc-icon></span>
                ${t.label}
              </div>
            `)}
          </uwc-stack>
        </uwc-container>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-trust-bar': WebsiteTrustBar;
  }
}
