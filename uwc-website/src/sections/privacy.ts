import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('website-privacy')
export class WebsitePrivacy extends LitElement {
  static override styles = css`
    :host { display: block; }
    h1, h2, h3, h4, p { margin: 0; }

    .privacy {
      padding: 6rem 0;
      background: linear-gradient(135deg, #faf9ff 0%, #eef2ff 100%);
      border-top: 1px solid #e0e7ff;
      text-align: center;
    }

    .privacy-h2 {
      font-size: clamp(1.875rem, 4vw, 2.75rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      color: var(--uwc-text-color, #111827);
      margin-bottom: 1rem;
    }

    .privacy-lead {
      max-width: 54ch;
      margin: 0 auto 3.5rem;
      font-size: 1.0625rem;
      line-height: 1.7;
      color: var(--uwc-text-color-secondary, #6b7280);
    }

    .pillar {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.625rem;
      padding: 1.75rem 1.25rem;
      background: var(--uwc-surface-ground, #f9fafb);
      border: 1px solid var(--uwc-surface-border, #e5e7eb);
      border-radius: 16px;
    }

    .pillar-icon  { display:inline-flex; justify-content:center; font-size: 2rem; line-height: 1; }

    .pillar-label {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--uwc-text-color, #111827);
    }
  `;

  override render() {
    return html`
      <section class="privacy" id="privacy">
        <uwc-container>
          <h2 class="privacy-h2">Your data never leaves your device.</h2>
          <p class="privacy-lead">
            Every tool in UWCKit processes files directly in your browser. No
            accounts, no subscriptions, no file uploads to any server — ever.
          </p>

          <uwc-grid cols="2 sm:4" gap="md">
            <div class="pillar">
              <span class="pillar-icon"><uwc-icon name="cloud-slash" size="2rem" aria-hidden="true"></uwc-icon></span>
              <span class="pillar-label">No server uploads — ever</span>
            </div>
            <div class="pillar">
              <span class="pillar-icon"><uwc-icon name="unlock" size="2rem" aria-hidden="true"></uwc-icon></span>
              <span class="pillar-label">No account or sign-up</span>
            </div>
            <div class="pillar">
              <span class="pillar-icon"><uwc-icon name="gift" size="2rem" aria-hidden="true"></uwc-icon></span>
              <span class="pillar-label">100% free, forever</span>
            </div>
            <div class="pillar">
              <span class="pillar-icon"><uwc-icon name="wifi" size="2rem" aria-hidden="true"></uwc-icon></span>
              <span class="pillar-label">Works offline after first load</span>
            </div>
          </uwc-grid>
        </uwc-container>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-privacy': WebsitePrivacy;
  }
}
