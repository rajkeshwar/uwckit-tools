import { LitElement, html, css } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('website-footer')
export class WebsiteFooter extends LitElement {
  static override styles = css`
    :host { display: block; }
    h1, h2, h3, h4, p { margin: 0; }
    a { text-decoration: none; }

    footer {
      background: var(--uwc-surface-0, #fff);
      border-top: 1px solid var(--uwc-surface-border, #e5e7eb);
      padding: 4rem 0 2rem;
    }

    .brand-name {
      font-size: 1.25rem;
      font-weight: 900;
      letter-spacing: -0.025em;
      color: var(--uwc-text-color, #111827);
      margin-bottom: 0.5rem;
    }

    .brand-desc {
      font-size: 0.9rem;
      line-height: 1.65;
      color: var(--uwc-text-color-secondary, #6b7280);
    }

    .ft-col-title {
      font-size: 0.8125rem;
      font-weight: 700;
      letter-spacing: 0.07em;
      text-transform: uppercase;
      color: var(--uwc-text-color, #111827);
      margin: 0 0 1rem;
    }

    .ft-links {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .ft-links a {
      font-size: 0.9375rem;
      color: var(--uwc-text-color-secondary, #6b7280);
    }

    .ft-links a:hover { color: var(--uwc-primary-color, #6366f1); }

    .ft-bottom {
      margin-top: 3rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--uwc-surface-border, #e5e7eb);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem;
      font-size: 0.8125rem;
      color: var(--uwc-text-color-secondary, #9ca3af);
    }
  `;

  override render() {
    return html`
      <footer>
        <uwc-container>
          <uwc-grid cols="1 sm:2 lg:5" gap="xl">
            <uwc-stack gap="sm">
              <div class="brand-name">
                UWC<span style="color:var(--uwc-primary-color,#6366f1)">kit</span>
              </div>
              <p class="brand-desc">
                Free, privacy-first browser tools for everyone.<br />
                No sign-up. No server uploads.
              </p>
            </uwc-stack>

            <div>
              <p class="ft-col-title">Tools</p>
              <div class="ft-links">
                <a href="https://resume.uwckit.com/" target="_blank" rel="noopener">ResumeForge</a>
                <a href="https://pdfstudio.uwckit.com/" target="_blank" rel="noopener">PDF Studio</a>
                <a href="https://proshot.uwckit.com/" target="_blank" rel="noopener">ProShot Studio</a>
                <a href="https://playground.uwckit.com/" target="_blank" rel="noopener">UWCPen Playground</a>
                <a href="https://bookcraft.uwckit.com/" target="_blank" rel="noopener">BookCraft</a>
              </div>
            </div>

            <div>
              <p class="ft-col-title">Sections</p>
              <div class="ft-links">
                <a href="#resumeforge">Resume Builder</a>
                <a href="#pdfstudio">PDF Tools</a>
                <a href="#proshot">Photo Editor</a>
                <a href="#uwcpen">Code Playground</a>
                <a href="#bookcraft">Book Creator</a>
              </div>
            </div>

            <div>
              <p class="ft-col-title">Developers</p>
              <div class="ft-links">
                <a href="https://components.uwckit.com/" target="_blank" rel="noopener noreferrer">UWC Components</a>
                <a href="https://components.uwckit.com/components/button/overview" target="_blank" rel="noopener noreferrer">Component Docs</a>
                <a href="#components">Design System</a>
              </div>
            </div>

            <div>
              <p class="ft-col-title">About</p>
              <div class="ft-links">
                <a href="#privacy">Privacy</a>
                <a href="#home">How it works</a>
              </div>
            </div>
          </uwc-grid>

          <div class="ft-bottom">
            <span>© ${new Date().getFullYear()} UWCKit. All rights reserved.</span>
            <span>Built with care · Deployed on Vercel · Privacy first</span>
          </div>
        </uwc-container>
      </footer>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'website-footer': WebsiteFooter;
  }
}
