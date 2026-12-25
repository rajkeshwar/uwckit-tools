import { LitElement, html, type TemplateResult } from 'lit';
import { PluginRegistry } from '../core/PluginRegistry.js';
import type { PluginMeta } from '../core/interfaces/index.js';
import type { FrameNavItem, DockItem } from '../../../shared/tools-frame.js';
import '../../../shared/tools-frame.js';
import '../ui/index.js';
import './uwc-info-dialog.js';

/** Presentation copy from the design proposal, keyed by plugin id. */
const TOOL_UI: Record<string, { nav: string; crumb: string; tagline: string; tile: string; lede?: string }> = {
  'merge':         { nav: 'Merge',           crumb: 'Merge',          tagline: 'Join PDFs',        tile: 'primary', lede: 'Combine documents into one file. Drag to reorder — pages are joined in the order shown.' },
  'compress':      { nav: 'Compress',        crumb: 'Compress',       tagline: 'Shrink file size', tile: 'warning' },
  'images-to-pdf': { nav: 'Images → PDF',    crumb: 'Images → PDF',   tagline: 'JPG, PNG, WebP',   tile: 'info' },
  'sign-annotate': { nav: 'Sign & annotate', crumb: 'Sign & annotate', tagline: 'Pen, text, shapes', tile: 'help' },
  'extract-text':  { nav: 'Extract → DOCX',  crumb: 'Extract → DOCX', tagline: 'Text to Word',     tile: 'success' },
};

interface DialogEl extends HTMLElement { show(): void; hide(): void; }

/** Tools pinned to the phone dock; every other tool lives in the "All tools" sheet. */
const DOCK_TOOLS: Array<[id: string, label: string]> = [['merge', 'Merge'], ['compress', 'Compress'], ['images-to-pdf', 'Images'], ['sign-annotate', 'Sign']];

/**
 * PDF Studio shell — the shared Lumen `<tools-frame>` (sidebar · header ·
 * status bar) around the plugin workspace. Light DOM so global @uwckit
 * styles and the frame slots apply directly. Phones: the frame's bottom
 * dock switches between the four core tools, and "All tools" opens a
 * uwc-drawer sheet with every tool (PDF and on-device AI).
 */
export class UwcAppShell extends LitElement {
  static properties = { activeId: { state: true }, plugins: { state: true } };

  activeId = 'merge';
  plugins: PluginMeta[] = [];
  /** One live element per plugin so tool state survives switching tabs. */
  private readonly views = new Map<string, HTMLElement>();
  private unsub?: () => void;
  private readonly narrow = window.matchMedia('(max-width: 768px)');
  private readonly onNarrow = (): void => { this.requestUpdate(); };

  createRenderRoot(): HTMLElement { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    const sync = () => { this.plugins = PluginRegistry.instance.getMeta(); };
    sync();
    this.unsub = PluginRegistry.instance.subscribe(sync);
    this.narrow.addEventListener('change', this.onNarrow);
    const hash = location.hash.replace('#', '');
    if (hash && PluginRegistry.instance.getById(hash)) this.activeId = hash;
  }

  disconnectedCallback(): void { this.unsub?.(); this.narrow.removeEventListener('change', this.onNarrow); super.disconnectedCallback(); }

  private get active(): PluginMeta | undefined { return this.plugins.find((p) => p.id === this.activeId); }

  private get nav(): FrameNavItem[] {
    const item = (p: PluginMeta): FrameNavItem => ({ id: p.id, label: TOOL_UI[p.id]?.nav ?? p.name, icon: p.icon, badge: p.badge });
    const pdf = this.plugins.filter((p) => p.category === 'pdf').map(item);
    const ai = this.plugins.filter((p) => p.category === 'ai').map(item);
    return [
      { id: 'grp-pdf', label: 'PDF tools', icon: 'tools', items: pdf },
      ...(ai.length ? [{ id: 'grp-ai', label: 'AI assist', icon: 'stars', items: ai }] : []),
    ];
  }

  private navigate(id: string): void {
    if (!PluginRegistry.instance.getById(id) || id === this.activeId) return;
    PluginRegistry.instance.getById(this.activeId)?.onDeactivate?.();
    this.activeId = id;
    history.replaceState(null, '', `#${id}`);
    PluginRegistry.instance.getById(id)?.onActivate?.();
    document.querySelector('.ps-main')?.scrollTo({ top: 0 });
  }

  private view(meta: PluginMeta): HTMLElement {
    let el = this.views.get(meta.id);
    if (!el) { el = document.createElement(meta.tag); this.views.set(meta.id, el); }
    return el;
  }

  private openInfo(): void { (this.querySelector('#info-dialog') as DialogEl | null)?.show(); }

  private get dock(): DockItem[] {
    const items = DOCK_TOOLS.filter(([id]) => this.plugins.some((p) => p.id === id))
      .map(([id, label]) => ({ id, label, icon: this.plugins.find((p) => p.id === id)!.icon }));
    return [...items, { id: 'all-tools', label: 'All tools', icon: 'grid-3x3-gap' }];
  }

  /** Dock id shown as current: a pinned tool, or "All tools" for the rest. */
  private get dockActive(): string {
    return DOCK_TOOLS.some(([id]) => id === this.activeId) ? this.activeId : 'all-tools';
  }

  private onDock(e: Event): void {
    const id = (e as CustomEvent<{ id: string }>).detail.id;
    if (id === 'all-tools') (this.querySelector('#tools-sheet') as DialogEl | null)?.show();
    else this.navigate(id);
  }

  private pickFromSheet(id: string): void {
    (this.querySelector('#tools-sheet') as DialogEl | null)?.hide();
    this.navigate(id);
  }

  /** Card grid of one tool category, used by the phone "All tools" sheet. */
  private toolCards(category: string): TemplateResult {
    return html`<uwc-grid cols="2" gap="sm">
      ${this.plugins.filter((p) => p.category === category).map((p) => html`
        <uwc-card interactive outline class=${p.id === this.activeId ? 'ps-current' : ''} title=${TOOL_UI[p.id]?.nav ?? p.name}
          subtitle=${TOOL_UI[p.id]?.tagline ?? ''} @click=${() => this.pickFromSheet(p.id)}>
          <uwc-icon slot="eyebrow" name=${p.icon} tile=${TOOL_UI[p.id]?.tile ?? 'help'} size="1rem"></uwc-icon>
        </uwc-card>`)}
    </uwc-grid>`;
  }

  render(): TemplateResult {
    const a = this.active;
    const ai = a?.category === 'ai';
    const group = this.plugins.filter((p) => p.category === a?.category);
    const others = this.plugins.filter((p) => p.id !== a?.id).slice(0, 4);
    return html`
      <style>
        uwc-app-shell { display: block; }
        .ps-main { flex: 1 1 auto; min-height: 0; overflow: auto; background: var(--uwc-surface-sunken); }
        .ps-crumb { display: inline-flex; align-items: center; gap: .6rem; font: 700 1rem var(--uwc-font-display); }
        .ps-h1 { margin: 0; font: 800 clamp(1.4rem, 3vw, 1.9rem)/1.15 var(--uwc-font-display); letter-spacing: -.02em; }
        .ps-eyebrow { font: 700 .7rem var(--uwc-font-family); letter-spacing: .12em; text-transform: uppercase; color: var(--uwc-color-primary); }
        .ps-eyebrow.muted { color: var(--uwc-text-muted); }
        @media (max-width: 900px) { .ps-hide-sm, .ps-crumbs { display: none !important; } }
        @media (max-width: 768px) { .ps-others { display: none; } .ps-main uwc-container { --uwc-container-pad: 1rem; } }
        #tools-sheet { --uwc-drawer-content-padding: .5rem 1rem calc(1rem + env(safe-area-inset-bottom, 0px)); }
        #tools-sheet uwc-card { --uwc-card-padding: .8rem; }
        #tools-sheet uwc-card.ps-current { --uwc-card-border-color: var(--uwc-color-primary); }
        .ps-lede { margin: 0; color: var(--uwc-text-secondary); }
      </style>
      <tools-frame module="pdfstudio" .active=${this.activeId} .nav=${this.nav} .dock=${this.dock} dock-active=${this.dockActive}
        heading=${(a && (TOOL_UI[a.id]?.nav ?? a.name)) || 'PDF Studio'}
        @frame-nav=${(e: Event) => this.navigate((e as CustomEvent<{ id: string }>).detail.id)}
        @dock-select=${(e: Event) => this.onDock(e)}>

        <uwc-breadcrumb slot="header-start" class="ps-crumbs" .model=${[{ label: 'PDF Studio' }, { label: (a && TOOL_UI[a.id]?.crumb) || a?.name || '' }]}></uwc-breadcrumb>
        <uwc-tag slot="header-end" class="ps-hide-sm" value=${ai ? 'On-device AI' : 'Nothing leaves this device'} severity=${ai ? 'help' : 'success'} icon=${ai ? 'stars' : 'shield-lock'} rounded></uwc-tag>
        <uwc-button slot="header-end" variant="secondary" size="small" icon="question-circle" label=${this.narrow.matches ? '' : 'How it works'}
          ?icon-only=${this.narrow.matches} ?outline=${!this.narrow.matches} ?text=${this.narrow.matches} ariaLabel="How it works"
          @click=${() => this.openInfo()}></uwc-button>

        <div class="ps-main">
          <uwc-container size="xl" pad="lg">
            <uwc-stack gap="lg">
              ${a ? html`
                <uwc-stack gap="xs">
                  <span class="ps-eyebrow">${ai ? 'On-device AI' : 'Tool'} · ${group.indexOf(a) + 1} of ${group.length}</span>
                  <h1 class="ps-h1">${a.name}</h1>
                  <p class="ps-lede">${TOOL_UI[a.id]?.lede ?? a.description}</p>
                </uwc-stack>
                ${this.view(a)}
                <uwc-stack gap="sm" class="ps-others">
                  <span class="ps-eyebrow muted">Other tools</span>
                  <uwc-grid cols="1 sm:2 lg:4" gap="md">
                    ${others.map((p) => html`
                      <uwc-card interactive outline title=${TOOL_UI[p.id]?.nav ?? p.name} subtitle=${TOOL_UI[p.id]?.tagline ?? p.description} @click=${() => this.navigate(p.id)}>
                        <uwc-icon slot="eyebrow" name=${p.icon} tile=${TOOL_UI[p.id]?.tile ?? 'help'} size="1.1rem"></uwc-icon>
                      </uwc-card>`)}
                  </uwc-grid>
                </uwc-stack>` : html`<uwc-empty heading="Select a tool from the sidebar"></uwc-empty>`}
            </uwc-stack>
          </uwc-container>
        </div>

        <span slot="status-start">pdf-lib · PDF.js · docx — loaded on demand</span>
        <uwc-tag slot="status-end" value="0 bytes uploaded" severity="success" dot size="small"></uwc-tag>
      </tools-frame>

      <uwc-drawer id="tools-sheet" position="bottom" sheet closable close-on-outside-click header="All tools">
        <uwc-stack gap="md">
          <uwc-stack gap="xs"><span class="ps-eyebrow muted">PDF tools</span>${this.toolCards('pdf')}</uwc-stack>
          ${this.plugins.some((p) => p.category === 'ai') ? html`
            <uwc-stack gap="xs"><span class="ps-eyebrow muted">On-device AI</span>${this.toolCards('ai')}</uwc-stack>` : ''}
        </uwc-stack>
      </uwc-drawer>

      <uwc-dialog id="info-dialog" header="PDF Studio — features and how to use" description="Everything runs in your browser." width="min(820px, 96vw)">
        <uwc-info-dialog></uwc-info-dialog>
        <uwc-button slot="footer" label="Got it" @click=${() => (this.querySelector('#info-dialog') as DialogEl).hide()}></uwc-button>
      </uwc-dialog>
    `;
  }
}

customElements.define('uwc-app-shell', UwcAppShell);
declare global { interface HTMLElementTagNameMap { 'uwc-app-shell': UwcAppShell; } }
