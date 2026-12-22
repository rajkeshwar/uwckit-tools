import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { APPS } from '../data/apps.js';
import { scrollToSection } from '../utils/scroll.js';

@customElement('website-overview')
export class WebsiteOverview extends LitElement {
  static override styles = css`
    :host { display: block; }
    h1, h2, h3, h4, p { margin: 0; }
    img { display: block; max-width: 100%; }

    .overview {
      padding: 5rem 0;
      background: linear-gradient(135deg, #f8faff 0%, #eff6ff 100%);
    }

    .section-hd {
      text-align: center;
      margin-bottom: 3rem;
    }

    .eyebrow {
      display: inline-block;
      font-size: 0.8125rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--uwc-primary-color, #6366f1);
      margin-bottom: 0.75rem;
    }

    .section-title {
      font-size: clamp(1.625rem, 3vw, 2.25rem);
      font-weight: 800;
      letter-spacing: -0.025em;
      color: var(--uwc-text-color, #111827);
      margin-bottom: 0.75rem;
    }

    .section-sub {
      max-width: 58ch;
      margin: 0 auto;
      font-size: 1rem;
      line-height: 1.7;
      color: var(--uwc-text-color-secondary, #6b7280);
    }

    .tool-card-wrap {
      position: relative;
      border-radius: 16px;
      overflow: hidden;
    }

    .card-accent-bar {
      height: 4px;
      width: 100%;
      border-radius: 16px 16px 0 0;
    }

    .card-shot {
      width: 100%;
      height: 200px;
      object-fit: cover;
      object-position: top center;
      border-bottom: 1px solid var(--uwc-surface-border, #e5e7eb);
    }

    .card-img-wrap { position: relative; }

    .card-badge {
      position: absolute;
      top: 0.625rem;
      right: 0.625rem;
      font-size: 0.6875rem;
      font-weight: 700;
      padding: 0.2rem 0.6rem;
      border-radius: 999px;
      border: 1px solid transparent;
      pointer-events: none;
    }

    .card-icon-wrap {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .card-app-icon {
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.125rem;
      flex-shrink: 0;
    }

    .card-name {
      font-size: 1.0625rem;
      font-weight: 700;
      color: var(--uwc-text-color, #111827);
    }

    .card-desc {
      font-size: 0.9375rem;
      line-height: 1.6;
      color: var(--uwc-text-color-secondary, #6b7280);
      margin: 0;
    }

    .card-footer-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .open-app-link {
      text-decoration: none;
    }
  `;

  override render() {
    return html`
      <section class="overview" id="tools">
        <uwc-container>
          <div class="section-hd">
            <span class="eyebrow">The Toolkit</span>
            <h2 class="section-title">Everything you need.<br/>Nothing you don't.</h2>
            <p class="section-sub">
              Five meticulously crafted tools that solve real problems — no bloat,
              no paywalls, no distractions.
            </p>
          </div>

          <uwc-grid cols="1 sm:2 lg:3" gap="lg">
            ${APPS.map(app => html`
              <uwc-card subtitle=${app.tagline} elevated>
                <div slot="header" class="card-img-wrap">
                  <img class="card-shot" src=${app.img}
                        alt="${app.name} — ${app.tagline}: screenshot of the app interface"
                        width=${app.imgW} height=${app.imgH} loading="lazy" decoding="async" />
                  <span class="card-badge"
                    style="background:${app.accentBg};color:${app.accent};border-color:${app.accentMuted}">
                    ${app.badge}
                  </span>
                </div>

                <span slot="title">
                  <div class="card-icon-wrap">
                    <div class="card-app-icon" style="background:${app.accentBg};color:${app.accent}">
                      <uwc-icon name=${app.icon} size="1.25rem" aria-hidden="true"></uwc-icon>
                    </div>
                    <span class="card-name">${app.name}</span>
                  </div>
                </span>

                <p class="card-desc">${app.shortDesc}</p>

                <div class="card-footer-row" slot="footer">
                  <a class="open-app-link" href=${app.url} target="_blank" rel="noopener noreferrer">
                    <uwc-button variant="primary">Open app</uwc-button>
                  </a>
                  <a class="open-app-link" href="#${app.id}" @click=${(e: Event) => { e.preventDefault(); scrollToSection(app.id); }}>
                    <uwc-button outline icon="arrow-right" icon-pos="right">Learn more</uwc-button>
                  </a>
                </div>
              </uwc-card>
            `)}
          </uwc-grid>
        </uwc-container>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-overview': WebsiteOverview;
  }
}
