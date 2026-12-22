import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { APPS } from '../data/apps.js';
import { scrollToSection } from '../utils/scroll.js';

@customElement('website-hero')
export class WebsiteHero extends LitElement {
  static override styles = css`
    :host { display: block; }
    h1, h2, h3, h4, p { margin: 0; }
    img { display: block; max-width: 100%; }

    .hero {
      padding: 5.5rem 0 4.5rem;
      background:
        radial-gradient(ellipse 55% 60% at 85% 0%, color-mix(in oklab, var(--uwc-color-primary) 16%, transparent), transparent 70%),
        var(--uwc-surface-raised);
      border-bottom: 1px solid var(--uwc-border);
    }

    .hero-tag { margin-bottom: 1.625rem; }

    .hero-h1 {
      font-size: clamp(2.5rem, 5.5vw, 3.875rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      font-family: var(--uwc-font-display);
      line-height: 1.06;
      color: var(--uwc-text);
      margin-bottom: 1.375rem;
    }

    .hero-h1 em {
      font-style: normal;
      color: var(--uwc-color-primary);
    }

    .hero-lead {
      font-size: 1.125rem;
      line-height: 1.7;
      color: var(--uwc-text-secondary);
      margin-bottom: 2.25rem;
      max-width: 46ch;
    }

    .hero-left {
      text-align: left;
      align-items: flex-start;
    }

    .hero-ctas {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }

    /* Mini-cards */
    uwc-card {
      cursor: pointer;
      transition: transform 0.18s;
    }

    uwc-card:hover { transform: translateY(-2px); }

    .mini-card-wide { grid-column: 1 / -1; }

    .mini-icon {
      width: 2.625rem;
      height: 2.625rem;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .mini-label, .mini-sub { text-align: left; }
    .mini-label {
      font-size: 0.875rem;
      font-weight: 700;
      color: var(--uwc-text);
      line-height: 1.2;
    }

    .mini-link { color: inherit; text-decoration: none; }
    .mini-link:hover { text-decoration: underline; }

    .mini-sub {
      font-size: 0.75rem;
      color: var(--uwc-text-secondary);
      margin-top: 0.15rem;
      line-height: 1.4;
    }

    /* Featured components card */
    .mini-card-featured {
      grid-column: 1 / -1;
      cursor: pointer;
      --uwc-card-bg: color-mix(in oklab, var(--uwc-color-primary) var(--uwc-tint-soft), var(--uwc-surface));
      --uwc-card-shadow: none;
      border: 1.5px solid var(--uwc-color-primary) !important;
      transition: transform 0.18s, box-shadow 0.18s;
    }

    .mini-card-featured:hover {
      transform: translateY(-2px);
      --uwc-card-shadow: var(--uwc-shadow-lg);
    }

    .comp-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      font-size: 0.6875rem;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      padding: 0.2rem 0.65rem;
      border-radius: 999px;
      background: color-mix(in oklab, var(--uwc-color-primary) var(--uwc-tint-soft), var(--uwc-surface));
      border: 1px solid color-mix(in oklab, var(--uwc-color-primary) 35%, var(--uwc-surface));
      color: var(--uwc-color-primary);
      white-space: nowrap;
      flex-shrink: 0;
    }

    .comp-arrow {
      font-size: 1rem;
      color: var(--uwc-color-primary);
      margin-left: auto;
      flex-shrink: 0;
    }
  `;

  override render() {
    return html`
      <section class="hero" id="home">
        <uwc-container>
          <uwc-grid cols="1 lg:2" gap="2xl" align="center">

            <uwc-stack gap="none" class="hero-left">
              <uwc-tag class="hero-tag" value="Free · Private · No account needed" icon="shield-check"
                severity="info" variant="outlined" rounded></uwc-tag>

              <h1 class="hero-h1">
                Tools that work<br /><em>for you,</em><br />not against you.
              </h1>

              <p class="hero-lead">
                Five powerful browser apps built on our open-source
                <strong style="color:var(--uwc-color-primary)">UWC Components</strong>
                design system — all running locally. Your files never leave your device.
              </p>

              <div class="hero-ctas">
                <uwc-button variant="primary" rounded size="large" icon="arrow-right" icon-pos="right"
                  @click=${() => scrollToSection('tools')}>Explore all tools</uwc-button>
                <uwc-button size="large" outline rounded
                  @click=${() => scrollToSection('privacy')}>See how it works</uwc-button>
              </div>
            </uwc-stack>

            <uwc-grid cols="2" gap="sm">

              <!-- Featured UWC Components card — the core building block -->
              <uwc-card
                class="mini-card-featured"
                style="--uwc-card-body-padding: 1rem 1.125rem;"
                @click=${() => window.open('https://components.uwckit.com/', '_blank', 'noopener,noreferrer')}>
                <div style="display:flex;align-items:center;gap:0.875rem">
                  <div class="mini-icon"
                       style="background:var(--uwc-color-primary);color:var(--uwc-on-primary);font-size:1.375rem">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
                      <line x1="12" y1="22" x2="12" y2="15.5"></line>
                      <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
                    </svg>
                  </div>
                  <div style="flex:1;min-width:0">
                    <div class="mini-label" style="font-size:0.9375rem;color:var(--uwc-text)"><a class="mini-link" href="https://components.uwckit.com/" target="_blank" rel="noopener noreferrer" @click=${(e: Event) => e.stopPropagation()}>UWC Components</a></div>
                    <div class="mini-sub" style="color:var(--uwc-color-primary)">
                      The design system powering all 5 apps · 50+ components · 5 themes
                    </div>
                  </div>
                  <span class="comp-badge"><uwc-icon name="star-fill" size="0.7rem" aria-hidden="true"></uwc-icon> Core</span>
                  <uwc-icon class="comp-arrow" name="box-arrow-up-right" size="1rem" aria-hidden="true"></uwc-icon>
                </div>
              </uwc-card>

              ${APPS.map((app, i) => html`
                <uwc-card
                  class="${i === APPS.length - 1 ? 'mini-card-wide' : ''}"
                  style="--uwc-card-body-padding: 0.875rem 1rem;"
                  @click=${() => window.open(app.url, '_blank', 'noopener,noreferrer')}>
                  <div style="display:flex;align-items:center;gap:0.75rem">
                    <div class="mini-icon" style="background:${app.accentBg};color:${app.accent}">
                      <uwc-icon name=${app.icon} size="1.35rem" aria-hidden="true"></uwc-icon>
                    </div>
                    <div>
                      <div class="mini-label"><a class="mini-link" href=${app.url} target="_blank" rel="noopener noreferrer"
                        @click=${(e: Event) => e.stopPropagation()}>${app.name}</a></div>
                      <div class="mini-sub">${app.miniSub}</div>
                    </div>
                  </div>
                </uwc-card>
              `)}
            </uwc-grid>

          </uwc-grid>
        </uwc-container>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-hero': WebsiteHero;
  }
}
