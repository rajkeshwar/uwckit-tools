import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { App } from '../types.js';

function splitFeature(feat: string): { title: string; desc: string } {
  const idx = feat.indexOf(' — ');
  if (idx === -1) return { title: feat, desc: '' };
  return { title: feat.slice(0, idx), desc: feat.slice(idx + 3) };
}

@customElement('website-feature-section')
export class WebsiteFeatureSection extends LitElement {
  static override styles = css`
    :host { display: block; }
    h1, h2, h3, h4, p { margin: 0; }
    img { display: block; max-width: 100%; }

    :host { background: linear-gradient(135deg, #faf9ff 0%, #eef2ff 100%); }
    :host([alt]) { background: linear-gradient(135deg, #f8faff 0%, #eff6ff 100%); }

    .feat {
      padding: 5.5rem 0;
      border-top: 1px solid var(--uwc-surface-border, #e5e7eb);
    }

    .feat-img-wrap {
      border-radius: 16px;
      overflow: hidden;
      box-shadow:
        0 4px 6px rgba(0,0,0,.06),
        0 20px 40px rgba(0,0,0,.10);
      border: 1px solid var(--uwc-surface-border, #e5e7eb);
    }

    .feat-shot { width: 100%; height: auto; display: block; }

    .feat-app-icon { display:inline-flex; justify-content:center; align-self:center; font-size: 2.75rem; line-height: 1; margin-bottom: 0.5rem; }
    .feat-cta { text-decoration: none; display: inline-block; }

    .feat-h2 {
      font-size: clamp(1.625rem, 3vw, 2.125rem);
      font-weight: 800;
      letter-spacing: -0.025em;
      color: var(--uwc-text-color, #111827);
      margin-bottom: 0.875rem;
    }

    .feat-desc {
      font-size: 1rem;
      line-height: 1.7;
      color: var(--uwc-text-color-secondary, #6b7280);
      margin-bottom: 1.75rem;
    }

    .feat-list {
      list-style: none;
      margin: 0 0 2rem;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .feat-list li {
      display: flex;
      align-items: flex-start;
      gap: 0.625rem;
      font-size: 0.9375rem;
      line-height: 1.55;
    }

    .feat-check {
      flex-shrink: 0;
      width: 1.25rem; height: 1.25rem;
      margin-top: 0.0625rem;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-size: 0.55rem;
      font-weight: 900;
    }

    .feat-item-bold  { font-weight: 600; color: var(--uwc-text-color, #111827); }
    .feat-item-muted { color: var(--uwc-text-color-secondary, #6b7280); }

    /* Column order — flipped via [flip] attribute */
    .feat-img-col  { order: 1; }
    .feat-text-col { order: 2; }
    :host([flip]) .feat-img-col  { order: 2; }
    :host([flip]) .feat-text-col { order: 1; }
  `;

  @property({ type: Object }) app!: App;
  @property({ type: Boolean, reflect: true }) flip = false;
  @property({ type: Boolean, reflect: true }) alt  = false;

  override render() {
    const { app } = this;
    return html`
      <section class="feat">
        <uwc-container>
          <uwc-grid cols="1 lg:2" gap="2xl" align="center">

            <div class="feat-img-col">
              <div class="feat-img-wrap">
                <img class="feat-shot" src=${app.img}
                     alt="${app.name} — ${app.tagline}: screenshot of the app interface"
                     width=${app.imgW} height=${app.imgH} loading="lazy" decoding="async" />
              </div>
            </div>

            <uwc-stack gap="none" class="feat-text-col">
              <span class="feat-app-icon" style="color:${app.accent}"><uwc-icon name=${app.icon} size="2.75rem" aria-hidden="true"></uwc-icon></span>
              <h2 class="feat-h2">${app.name}</h2>
              <p class="feat-desc">${app.longDesc}</p>

              <ul class="feat-list">
                ${app.features.map(f => {
                  const { title, desc } = splitFeature(f);
                  return html`
                    <li>
                      <span class="feat-check" style="background:${app.accent}">
                        <uwc-icon name="check" color="currentColor" size="14px"></uwc-icon>
                      </span>
                      <span style="text-align:left;">
                        <span class="feat-item-bold">${title}</span>
                        ${desc ? html` — <span class="feat-item-muted">${desc}</span>` : ''}
                      </span>
                    </li>
                  `;
                })}
              </ul>

              <div>
                <a class="feat-cta" href=${app.url} target="_blank" rel="noopener noreferrer">
                  <uwc-button variant=${app.buttonVariant} size="large" icon="arrow-right" icon-pos="right" rounded>Open ${app.name}</uwc-button>
                </a>
              </div>
            </uwc-stack>

          </uwc-grid>
        </uwc-container>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-feature-section': WebsiteFeatureSection;
  }
}
