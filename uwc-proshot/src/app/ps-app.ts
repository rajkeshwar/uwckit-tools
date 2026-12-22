import { LitElement, html, css, type TemplateResult } from 'lit';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { customElement, state } from 'lit/decorators.js';
import { engine } from '../core/engine.js';
import type { IPlugin } from '../core/types.js';
import type { FrameNavItem } from '../../../shared/tools-frame.js';
import '../../../shared/tools-frame.js';
import '../components/ps-notification-host.js';
import '../components/ps-loader-overlay.js';

/** Bootstrap-icon per tool (the plugin `icon` glyphs are decorative text). */
const NAV_ICON: Record<string, string> = {
  'bg-studio': 'magic',
  'smart-crop': 'crop',
  'passport-print': 'person-vcard',
  enhance: 'sliders',
};

/**
 * ProShot shell — the shared Lumen `<tools-frame>` (sidebar · header · status
 * bar) around the plugin workspaces. Light DOM so slots and global @uwckit
 * styles apply directly; every plugin panel stays mounted (display toggled)
 * so canvas pixels and loaded bitmaps survive tab switches.
 */
@customElement('ps-app')
export class PsApp extends LitElement {
  @state() private _activeTab = 'bg-studio';
  @state() private _plugins: IPlugin[] = [];
  @state() private _statusMsg = 'Ready';
  @state() private _statusActive = false;
  @state() private _loaderVisible = false;
  @state() private _loaderTitle = 'Loading AI Model';
  @state() private _loaderDesc = 'Please wait…';
  @state() private _loaderSub = 'Initialising…';
  @state() private _loaderPct = 0;

  private _notifHost!: { push(msg: string, type?: string): void } | null;

  static styles = css``;
  createRenderRoot(): HTMLElement { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this._plugins = engine.getPlugins();

    engine.bus.on('tab:switch', ({ tabId }) => { this._activeTab = tabId; });
    engine.bus.on('status:update', ({ msg, active }) => { this._statusMsg = msg; this._statusActive = active; });
    engine.bus.on('notify', ({ msg, type }) => this._notifHost?.push(msg, type));
    engine.bus.on('loader:show', ({ title, desc }) => {
      this._loaderTitle = title; this._loaderDesc = desc; this._loaderSub = 'Initialising…';
      this._loaderPct = 0; this._loaderVisible = true;
    });
    engine.bus.on('loader:update', ({ pct, msg }) => { this._loaderPct = pct; this._loaderSub = msg; });
    engine.bus.on('loader:hide', () => { this._loaderVisible = false; });

    const hash = location.hash.replace('#', '');
    const first = this._plugins.find((p) => p.id === hash) ?? this._plugins[0];
    if (first) this._activeTab = first.id;
  }

  protected firstUpdated(): void {
    this._notifHost = this.querySelector('ps-notification-host') as typeof this._notifHost;
  }

  private get _nav(): FrameNavItem[] {
    return [{
      id: 'grp-tools', label: 'Photo tools', icon: 'camera',
      items: this._plugins.map((p) => ({ id: p.id, label: p.label, icon: NAV_ICON[p.id] ?? 'image' })),
    }];
  }

  private _go(id: string): void {
    if (this._plugins.some((p) => p.id === id)) {
      engine.switchTab(id);
      history.replaceState(null, '', `#${id}`);
    }
  }

  render(): TemplateResult {
    const active = this._plugins.find((p) => p.id === this._activeTab);
    return staticHtml`
      <style>
        ps-app { display: block; }
        ps-app .ps-workspaces { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; background: var(--uwc-surface-sunken); }
        ps-app .ps-workspace { display: none; flex: 1; min-height: 0; overflow: hidden; }
        ps-app .ps-workspace.active { display: flex; }
        ps-app .ps-crumb { display: inline-flex; align-items: center; gap: .6rem; font: 700 1rem var(--uwc-font-display); }
        @media (max-width: 767px) { ps-app .ps-workspace.active { overflow-y: auto; display: block; } }
      </style>
      <tools-frame module="proshot" .active=${this._activeTab} .nav=${this._nav}
        @frame-nav=${(e: Event) => this._go((e as CustomEvent<{ id: string }>).detail.id)}>

        <span slot="header-start" class="ps-crumb">
          <strong>${active?.label ?? 'ProShot'}</strong>
          <uwc-tag value="Runs on your device" severity="success" icon="shield-lock" rounded size="small"></uwc-tag>
        </span>

        <div class="ps-workspaces">
          ${this._plugins.map((p) => {
            const tag = unsafeStatic(p.getPanelTag());
            return staticHtml`<div class="ps-workspace ${this._activeTab === p.id ? 'active' : ''}"><${tag}></${tag}></div>`;
          })}
        </div>

        <span slot="status-start">${this._statusMsg}</span>
        <uwc-tag slot="status-end" value=${this._statusActive ? 'Working…' : 'Idle'} severity=${this._statusActive ? 'info' : 'success'} dot size="small"></uwc-tag>
      </tools-frame>

      <ps-loader-overlay
        ?visible=${this._loaderVisible} .title=${this._loaderTitle} .desc=${this._loaderDesc}
        .sub=${this._loaderSub} .progress=${this._loaderPct}></ps-loader-overlay>
      <ps-notification-host></ps-notification-host>
    `;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-app': PsApp; } }
