import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';
import { FEATURES, STATS, APPS_USING } from '../data/spotlight.js';

@customElement('website-components-spotlight')
export class WebsiteComponentsSpotlight extends LitElement {
  static override styles = css`
    :host { display: block; --hi: #9496ff; }
    h2, p { margin: 0; }

    .spotlight {
      padding: 6rem 0;
      background: var(--uwc-surface-ink);
      position: relative;
      overflow: hidden;
    }

    .spotlight::before {
      content: '';
      position: absolute;
      top: -25%;
      right: -8%;
      width: 680px;
      height: 680px;
      background: radial-gradient(circle, rgba(148,150,255,0.20) 0%, transparent 68%);
      pointer-events: none;
    }

    .spotlight::after {
      content: '';
      position: absolute;
      bottom: -18%;
      left: -8%;
      width: 560px;
      height: 560px;
      background: radial-gradient(circle, rgba(148,150,255,0.12) 0%, transparent 65%);
      pointer-events: none;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8125rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--hi);
      margin-bottom: 1.375rem;
    }

    .eyebrow-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--hi);
      display: inline-block;
    }

    .section-title {
      font-size: clamp(2.125rem, 4.5vw, 3.25rem);
      font-weight: 800;
      letter-spacing: -0.03em;
      line-height: 1.08;
      font-family: var(--uwc-font-display);
      color: var(--uwc-ink-text);
      margin-bottom: 1.375rem;
    }

    .section-title em {
      font-style: normal;
      background: linear-gradient(90deg, #9496ff 0%, #c9a6ff 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .section-sub {
      font-size: 1.125rem;
      line-height: 1.75;
      color: var(--uwc-ink-text-muted);
      max-width: 52ch;
      margin-bottom: 3.5rem;
    }

    /* Stats — uwc-card overrides for dark surface */
    .stats-wrap {
      margin-bottom: 3.5rem;
      position: relative;
      z-index: 1;
    }

    .stats-wrap uwc-card {
      --uwc-card-bg: rgba(255,255,255,0.05);
      --uwc-card-border: 1px solid rgba(148,150,255,0.2);
      --uwc-card-body-padding: 1.375rem 1rem;
      backdrop-filter: blur(8px);
      text-align: center;
    }

    .stat-number {
      font-size: 2.125rem;
      font-weight: 800;
      font-family: var(--uwc-font-display);
      color: var(--uwc-ink-text);
      line-height: 1;
      margin-bottom: 0.375rem;
      letter-spacing: -0.03em;
    }

    .stat-label {
      font-size: 0.8rem;
      color: var(--hi);
      font-weight: 600;
      letter-spacing: 0.02em;
    }


    .feat-check {
      flex-shrink: 0;
      width: 1.5rem;
      height: 1.5rem;
      border-radius: 50%;
      background: rgba(148,150,255,0.28);
      border: 1px solid rgba(148,150,255,0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.6rem;
      color: var(--hi);
      font-weight: 900;
      margin-top: 0.125rem;
    }

    .feat-body strong {
      display: block;
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--uwc-ink-text);
      margin-bottom: 0.25rem;
    }

    .feat-body span {
      font-size: 0.8125rem;
      color: var(--uwc-ink-text-muted);
      line-height: 1.55;
    }

    /* CTAs */
    .cta-row {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      flex-wrap: wrap;
      margin-bottom: 1.75rem;
      position: relative;
      z-index: 1;
    }



    /* "Used in" bar */
    .used-in-bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      font-size: 0.8rem;
      color: var(--uwc-ink-text-muted);
      position: relative;
      z-index: 1;
    }

    .used-in-label {
      font-weight: 600;
      color: var(--uwc-ink-text-muted);
      margin-right: 0.25rem;
    }

    .app-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 999px;
      padding: 0.2rem 0.65rem;
      font-size: 0.75rem;
      color: var(--hi);
      font-weight: 500;
    }
  `;

  override render() {
    return html`
      <section class="spotlight" id="components">
        <uwc-container>

          <div class="eyebrow">
            <span class="eyebrow-dot"></span>
            Open Source &nbsp;·&nbsp; Framework-Agnostic &nbsp;·&nbsp; MIT License
          </div>

          <h2 class="section-title">
            The <em>core building block</em><br />behind everything.
          </h2>

          <p class="section-sub">
            Every tool on UWCkit is powered by <strong style="color:var(--uwc-ink-text)">UWC Components</strong> —
            a production-grade, framework-agnostic web component library built on open
            web standards. The same components you see in our apps are available for
            your own projects.
          </p>

          <div class="stats-wrap">
            <uwc-grid cols="2 sm:4" gap="md">
              ${STATS.map(s => html`
                <uwc-card>
                  <div class="stat-number">${s.number}</div>
                  <div class="stat-label">${s.label}</div>
                </uwc-card>
              `)}
            </uwc-grid>
          </div>

          <uwc-grid cols="1 sm:2" gap="1.375rem 2.5rem" style="margin-bottom:3rem;">
            ${FEATURES.map(f => html`
              <uwc-box display="flex" gap="sm" style="align-items:flex-start">
                <div class="feat-check">
                  <uwc-icon name="check" color="currentColor"></uwc-icon>
                </div>
                <div class="feat-body">
                  <strong>${f.title}</strong>
                  <span>${f.desc}</span>
                </div>
              </uwc-box>
            `)}
          </uwc-grid>

          <div class="cta-row">
            <uwc-button variant="primary" icon="arrow-right" icon-pos="right" rounded size="large"
              @click=${() => window.open('https://components.uwckit.com/', '_blank', 'noopener,noreferrer')}>
              Explore UWC Components
            </uwc-button>
            <uwc-link
              size="lg"
              style="--uwc-link-color: var(--uwc-ink-text);"
              href="https://components.uwckit.com/theme-designer/"
              target="_blank"
              icon="box-arrow-up-right"
              icon-pos="suffix">
              View UWC Theme Designer
            </uwc-link>
          </div>

          <div class="used-in-bar">
            <span class="used-in-label">Powers:</span>
            ${APPS_USING.map(a => html`<span class="app-pill">${a}</span>`)}
          </div>

        </uwc-container>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-components-spotlight': WebsiteComponentsSpotlight;
  }
}
