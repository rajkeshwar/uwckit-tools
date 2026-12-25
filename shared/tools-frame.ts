// ═══════════════════════════════════════════════════════════════
//  <tools-frame> — the shared Lumen app frame used by all four tools:
//  uwc-sidebar (brand · module nav · tool nav · profile/scheme), a
//  uwc-toolbar header and a status bar, all from @uwckit/components.
//  The tool supplies its content through slots:
//    header-start · header-center · header-end   (inside the toolbar)
//    (default)                                    (workspace area)
//    status-start · status-end                    (status bar)
//  Tool-specific navigation is passed as `nav` (PanelMenuItem[]); leaf
//  clicks fire `frame-nav` { id }. Light/dark is persisted and announced
//  with `scheme-change` { dark }.
//
//  Phones (≤768px): the status bar gives way to a bottom dock built from
//  `dock` (DockItem[]): views and sheets as icon-over-label buttons, plus
//  at most one raised primary action. A press fires `dock-select` { id };
//  the tool decides whether that switches a pane or opens a uwc-drawer
//  sheet, and reports the visible pane back through `dock-active`. The
//  header drops its centre slot (tools move those controls into sheets),
//  shows `heading` next to the menu button, and About moves into the
//  drawer footer.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, css, type TemplateResult } from 'lit';
import { MODULES, moduleHref } from './site.js';

export interface FrameNavItem {
  id?: string;
  label: string;
  icon?: string;
  badge?: string;
  href?: string;
  items?: FrameNavItem[];
}

/** One button of the phone dock. `primary` renders the raised main action. */
export interface DockItem {
  id: string;
  label: string;
  icon: string;
  primary?: boolean;
  badge?: string;
}

interface SidebarEl extends HTMLElement {
  items: FrameNavItem[];
  activeItem: FrameNavItem | null;
  toggle(): void;
}

const SCHEME_KEY = 'uwckit-scheme';

export class ToolsFrame extends LitElement {
  static properties = {
    module: { type: String },
    nav: { attribute: false },
    active: { type: String },
    dock: { attribute: false },
    dockActive: { type: String, attribute: 'dock-active' },
    heading: { type: String },
    dark: { state: true },
    narrow: { state: true },
    collapsed: { state: true },
  };

  module = '';
  nav: FrameNavItem[] = [];
  active = '';
  /** Phone dock buttons; empty keeps the status bar on phones too. */
  dock: DockItem[] = [];
  /** Id of the dock button shown as current (the visible pane). */
  dockActive = '';
  /** Short title shown beside the menu button on phones (defaults to the tool name). */
  heading = '';
  dark = true;
  narrow = false;
  /** Desktop icon-rail state, mirrored from the sidebar's toggle event. */
  collapsed = false;
  private mq = matchMedia('(max-width: 768px)');
  private onMq = (): void => { this.narrow = this.mq.matches; };

  static styles = css`
    :host { display: block; height: 100dvh; background: var(--uwc-surface-sunken); color: var(--uwc-text); font-family: var(--uwc-font-family); }
    .shell { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); height: 100%; }
    uwc-sidebar { height: 100%; }
    /* Always the last column: on phones the sidebar leaves the grid (overlay drawer), and an
       auto-placed .main would land in the auto column and leave the 1fr column as an empty strip. */
    .main { grid-column: -2 / -1; grid-row: 1; display: grid; grid-template-rows: auto minmax(0, 1fr) auto; min-width: 0; height: 100%; }
    .hdr { --uwc-toolbar-radius: 0; --uwc-toolbar-border: 0; --uwc-toolbar-shadow: none; --uwc-toolbar-padding: .4rem .9rem;
      border-bottom: 1px solid var(--uwc-border); position: relative; z-index: 5; }
    .grp { display: flex; align-items: center; gap: .5rem; min-width: 0; }
    .content { min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
    ::slotted(*) { min-height: 0; }
    .status { --uwc-toolbar-radius: 0; --uwc-toolbar-border: 0; --uwc-toolbar-shadow: none; --uwc-toolbar-min-height: 2.1rem;
      --uwc-toolbar-padding: 0 .9rem; border-top: 1px solid var(--uwc-border); font-size: var(--uwc-font-size-sm); color: var(--uwc-text-secondary); }
    .brand { display: flex; align-items: center; gap: .65rem; padding: .35rem .25rem; text-decoration: none; color: inherit;
      font: 800 1.05rem var(--uwc-font-display); letter-spacing: -.01em; }
    .brand small { display: block; font: 500 .7rem var(--uwc-font-family); color: var(--uwc-text-muted); letter-spacing: 0; }
    .foot { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
    .who { display: flex; align-items: center; gap: .5rem; font-size: var(--uwc-font-size-sm); }
    /* Collapsed rail: brand icon only, footer reduced to the scheme toggle */
    .brand.rail { justify-content: center; padding-inline: 0; }
    .brand.rail span { display: none; }
    .foot.rail { justify-content: center; }
    .foot.rail .who { display: none; }
    @media print { :host { height: auto; } .shell, .main { display: block; height: auto; }
      uwc-sidebar, .hdr, .status { display: none; } .content { display: block; overflow: visible; } }
    @media (max-width: 768px) { .hdr { --uwc-toolbar-padding: .3rem .5rem; --uwc-toolbar-min-height: 3.25rem; } }

    /* ── Phones: compact header ── */
    .m-title { display: flex; align-items: center; gap: .5rem; min-width: 0; font: 700 1rem var(--uwc-font-display); letter-spacing: -.01em; }
    .m-title span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .hdr.narrow [slot='start'] { flex: 1 1 auto; min-width: 0; }
    .hdr.narrow [slot='end'] { gap: .15rem; flex: none; }

    /* ── Phones: bottom dock (replaces the status bar) ── */
    .dock { display: flex; align-items: center; gap: .25rem; padding: .3rem .4rem calc(.3rem + env(safe-area-inset-bottom, 0px));
      background: var(--uwc-surface); border-top: 1px solid var(--uwc-border); box-shadow: 0 -6px 18px -12px rgb(0 0 0 / .25); }
    .dock .tab { flex: 1 1 0; min-width: 0; --uwc-btn-height: 3.1rem; --uwc-btn-padding-x: .15rem; --uwc-btn-gap: .2rem;
      --uwc-btn-font-size-sm: .68rem; --uwc-btn-radius: 14px; }
    .dock .tab:not([data-current]) { --uwc-btn-ghost-color: var(--uwc-text-secondary); }
    .dock .fab { flex: none; margin: 0 .2rem; --uwc-btn-height: 3rem; }
  `;

  private get sidebar(): SidebarEl | null { return this.renderRoot.querySelector('uwc-sidebar'); }

  connectedCallback(): void {
    super.connectedCallback();
    let saved: string | null = null;
    try { saved = localStorage.getItem(SCHEME_KEY); } catch { /* noop */ }
    const dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    this.applyScheme(dark, false);
    this.narrow = this.mq.matches;
    this.mq.addEventListener('change', this.onMq);
  }

  disconnectedCallback(): void { this.mq.removeEventListener('change', this.onMq); super.disconnectedCallback(); }

  /** Opens the page's static About dialog (`#about-dialog`, generated into index.html by scripts/seo.mjs). */
  private openAbout(): void {
    (document.getElementById('about-dialog') as (HTMLElement & { show?: () => void }) | null)?.show?.();
  }

  /** Public: set the colour scheme (also used by tools that restore their own preference). */
  applyScheme(dark: boolean, announce = true): void {
    this.dark = dark;
    document.documentElement.dataset.uwcColorScheme = dark ? 'dark' : 'light';
    try { localStorage.setItem(SCHEME_KEY, dark ? 'dark' : 'light'); } catch { /* noop */ }
    if (announce) this.dispatchEvent(new CustomEvent('scheme-change', { detail: { dark }, bubbles: true, composed: true }));
  }

  private get items(): FrameNavItem[] {
    const suite: FrameNavItem = {
      id: 'suite', label: 'UWC Kit Tools', icon: 'grid-1x2',
      items: MODULES.map((m) => ({ id: `mod-${m.id}`, label: m.name, icon: m.icon, href: moduleHref(m) })),
    };
    return [...this.nav, suite];
  }

  updated(): void {
    const sb = this.sidebar;
    if (!sb) return;
    sb.items = this.items;
    const flat = sb.items.flatMap((g) => g.items ?? [g]);
    sb.activeItem = flat.find((i) => i.id === this.active) ?? flat.find((i) => i.id === `mod-${this.module}`) ?? null;
  }

  private onSelect(e: Event): void {
    const item = (e as CustomEvent<{ item: FrameNavItem }>).detail.item;
    if (item.href) { location.href = item.href; return; }
    this.dispatchEvent(new CustomEvent('frame-nav', { detail: { id: item.id }, bubbles: true, composed: true }));
  }

  /** Phone dock: icon-over-label buttons for panes and sheets, plus one raised primary action. */
  private renderDock(): TemplateResult {
    const pick = (id: string): void => {
      this.dispatchEvent(new CustomEvent('dock-select', { detail: { id }, bubbles: true, composed: true }));
    };
    return html`
      <nav class="dock" aria-label="Views and actions">
        ${this.dock.map((d) => {
          if (d.primary) {
            return html`<uwc-button class="fab" icon=${d.icon} icon-only rounded raised aria-label=${d.label}
              @uwc-click=${() => pick(d.id)}></uwc-button>`;
          }
          const current = d.id === this.dockActive;
          return html`<uwc-button class="tab" size="small" .iconPos=${'top'} icon=${d.icon} label=${d.label}
            variant=${current ? 'primary' : 'secondary'} ?soft=${current} ?text=${!current}
            ?data-current=${current} aria-current=${current ? 'page' : 'false'}
            .badge=${d.badge} .badgeOverlay=${!!d.badge} @uwc-click=${() => pick(d.id)}></uwc-button>`;
        })}
      </nav>`;
  }

  render(): TemplateResult {
    const mod = MODULES.find((m) => m.id === this.module);
    return html`
      <div class="shell">
        <uwc-sidebar @uwc-item-select=${(e: Event) => this.onSelect(e)}
          @uwc-sidebar-toggle=${(e: Event) => { const d = (e as CustomEvent<{ collapsed: boolean; mobile: boolean }>).detail; if (!d.mobile) this.collapsed = d.collapsed; }}>
          <a slot="start" class=${this.collapsed && !this.narrow ? 'brand rail' : 'brand'} href=${mod ? moduleHref(mod) : '/'} aria-label=${mod?.name ?? 'UWC Kit Tools'}>
            <uwc-icon name=${mod?.icon ?? 'grid-1x2'} tile=${mod?.tone ?? 'primary'} size="1.2rem"></uwc-icon>
            <span>${mod?.name ?? 'UWC Kit'}<small>${mod?.tagline ?? ''}</small></span>
          </a>
          <div slot="end" class=${this.collapsed && !this.narrow ? 'foot rail' : 'foot'}>
            <span class="who"><uwc-avatar label="UK" size="small"></uwc-avatar>Guest · on-device</span>
            ${this.narrow ? html`<uwc-button variant="secondary" text icon-only size="small" icon="info-circle"
              aria-label=${`About ${mod?.name ?? 'this tool'}`} @uwc-click=${() => { this.sidebar?.toggle(); this.openAbout(); }}></uwc-button>` : ''}
            <uwc-button variant="secondary" text icon-only size="small" icon=${this.dark ? 'sun' : 'moon'}
              aria-label="Toggle dark mode" @uwc-click=${() => this.applyScheme(!this.dark)}></uwc-button>
          </div>
        </uwc-sidebar>

        <div class="main">
          <uwc-toolbar class=${this.narrow ? 'hdr narrow' : 'hdr'} aria-label="Page header">
            <span slot="start" class="grp">
              <uwc-button class="burger" variant="secondary" text icon-only size="small" icon="layout-sidebar"
                aria-label="Toggle navigation" @uwc-click=${() => this.sidebar?.toggle()}></uwc-button>
              ${this.narrow ? html`<span class="m-title"><uwc-icon name=${mod?.icon ?? 'grid-1x2'} tile=${mod?.tone ?? 'primary'} size=".95rem"></uwc-icon><span>${this.heading || mod?.name || 'UWC Kit'}</span></span>` : ''}
              <slot name="header-start"></slot>
            </span>
            ${this.narrow ? '' : html`<span slot="center" class="grp"><slot name="header-center"></slot></span>`}
            <span slot="end" class="grp">
              <slot name="header-end"></slot>
              ${this.narrow ? '' : html`<uwc-button variant="secondary" outline size="small" icon="info-circle" label="About"
                aria-label=${`About ${mod?.name ?? 'this tool'}`} @uwc-click=${() => this.openAbout()}></uwc-button>`}
            </span>
          </uwc-toolbar>

          <div class="content"><slot></slot></div>

          ${this.narrow && this.dock.length ? this.renderDock() : html`
            <uwc-toolbar class="status" aria-label="Status">
              <span slot="start" class="grp"><slot name="status-start"></slot></span>
              <span slot="end" class="grp"><slot name="status-end"></slot></span>
            </uwc-toolbar>`}
        </div>
      </div>
    `;
  }
}

customElements.define('tools-frame', ToolsFrame);
