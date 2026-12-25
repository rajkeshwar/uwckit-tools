import { LitElement, html, css, type TemplateResult } from 'lit';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { customElement, state } from 'lit/decorators.js';
import { engine } from '../core/engine.js';
import type { ViewMode, ExportKind } from '../core/types.js';
import type { IPlugin } from '../core/types.js';
import type { FrameNavItem, DockItem } from '../../../shared/tools-frame.js';
import { TAB } from '../components/ps-tabbar.js';
import '../../../shared/tools-frame.js';
import '../components/ps-notification-host.js';
import '../components/ps-loader-overlay.js';

/** Bootstrap-icon per tool (the plugin `icon` glyphs are decorative text). */
const NAV_ICON: Record<string, string> = {
  'bg-studio': 'image',
  'smart-crop': 'crop',
  enhance: 'magic',
  'passport-print': 'printer',
};

const ZOOMS = [1, 1.25, 1.5, 0.75];

const PHONE = '(max-width: 768px)';

/** Phone compare cycle: Edited → Split → Original. */
const VIEWS: { value: ViewMode; label: string; icon: string }[] = [
  { value: 'after', label: 'Edited', icon: 'stars' },
  { value: 'split', label: 'Split', icon: 'layout-split' },
  { value: 'before', label: 'Original', icon: 'image' },
];

type Sheet = HTMLElement & { show(): void; hide(): void };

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
  @state() private _view: ViewMode = 'after';
  @state() private _zoom = 0;
  @state() private _tick = 0;
  @state() private _narrow = false;

  private readonly _mq = window.matchMedia(PHONE);
  private readonly _onMq = (): void => { this._narrow = this._mq.matches; };

  private _notifHost!: { push(msg: string, type?: string): void } | null;

  static styles = css``;
  createRenderRoot(): HTMLElement { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this._plugins = engine.getPlugins();
    this._narrow = this._mq.matches;
    this._mq.addEventListener('change', this._onMq);

    engine.bus.on('tab:switch', ({ tabId }) => { this._activeTab = tabId; history.replaceState(null, '', `#${tabId}`); });
    for (const ev of ['studio:result', 'send:to-crop', 'send:to-enhance', 'send:to-passport'] as const) engine.bus.on(ev, () => { this._tick++; });
    engine.bus.on('session:change', () => { this._tick++; });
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
    if (first) { this._activeTab = first.id; engine.state.activeTab = first.id; }
  }

  disconnectedCallback(): void {
    this._mq.removeEventListener('change', this._onMq);
    super.disconnectedCallback();
  }

  protected firstUpdated(): void {
    this._notifHost = this.querySelector('ps-notification-host') as typeof this._notifHost;
  }

  private get _nav(): FrameNavItem[] {
    return [
      { id: 'grp-studio', label: 'Studio', icon: 'sliders',
        items: this._plugins.map((p) => ({ id: p.id, label: p.label, icon: NAV_ICON[p.id] ?? 'image' })) },
      { id: 'grp-session', label: 'Session', icon: 'collection', items: [
        { id: 'photos', label: 'Photos', icon: 'images', badge: engine.state.photos.length ? String(engine.state.photos.length) : undefined },
        { id: 'exports', label: 'Exports', icon: 'download' } ] },
    ];
  }

  private _go(id: string): void {
    if (id === 'photos') { engine.bus.emit('session:pick', {}); return; }
    if (id === 'exports') { this._openExport(); return; }
    if (this._plugins.some((p) => p.id === id)) {
      engine.switchTab(id);
      history.replaceState(null, '', `#${id}`);
    }
  }

  private _setView(v: ViewMode): void { this._view = v; engine.state.view = v; }

  private _openExport(): void {
    (this.querySelector(this._narrow ? '#export-sheet' : '#export-dialog') as Sheet | null)?.show();
  }

  /** Phone dock: one tab per tool, Export as the centre action. */
  private get _dock(): DockItem[] {
    const tools: DockItem[] = this._plugins.map((p) => ({ id: p.id, label: TAB[p.id]?.label ?? p.label, icon: NAV_ICON[p.id] ?? 'image' }));
    const mid = Math.ceil(tools.length / 2);
    return [...tools.slice(0, mid), { id: 'export', label: 'Export', icon: 'download', primary: true }, ...tools.slice(mid)];
  }

  /** Tap a tool to switch to it; tap the current tool again to raise its controls. */
  private _onDock(id: string): void {
    if (id === 'export') { this._openExport(); return; }
    if (id === this._activeTab) { this._controls(); return; }
    this._go(id);
  }

  /** The active tool's controls sheet (phones). */
  private _controls(): void {
    const panel = this.querySelector('.ps-workspace.active > *');
    (panel?.shadowRoot?.querySelector('ps-collapsible-sidebar') as (HTMLElement & { toggle(force?: boolean): void }) | null)?.toggle();
  }

  private _fromSheet(kind: ExportKind): void {
    (this.querySelector('#export-sheet') as Sheet | null)?.hide();
    this._export(kind);
  }

  private _cycleZoom(): void {
    this._zoom = (this._zoom + 1) % ZOOMS.length;
    this.style.setProperty('--ps-zoom', String(ZOOMS[this._zoom]));
  }

  private _export(kind: ExportKind): void {
    if (!engine.state.photos.length) { engine.notify('Add a photo first.', 'info'); return; }
    if (kind === 'sheet') engine.switchTab('passport-print');
    engine.bus.emit('export:request', { kind });
  }

  /** Phone header actions: compare cycle (where it applies) and the controls sheet. */
  private _phoneHeader(): TemplateResult {
    const compare = this._activeTab === 'bg-studio' || this._activeTab === 'enhance';
    const i = Math.max(0, VIEWS.findIndex((v) => v.value === this._view));
    const cur = VIEWS[i]!, next = VIEWS[(i + 1) % VIEWS.length]!;
    return html`
      ${compare ? html`<uwc-button slot="header-end" variant="secondary" text icon-only size="small" icon=${cur.icon}
        ariaLabel=${`View: ${cur.label}. Switch to ${next.label}`} title=${`${cur.label} — tap for ${next.label}`}
        @click=${() => this._setView(next.value)}></uwc-button>` : ''}
      <uwc-button slot="header-end" variant="primary" soft icon-only size="small" icon="sliders"
        ariaLabel="Adjust — open tool controls" title="Adjust" @click=${() => this._controls()}></uwc-button>`;
  }

  render(): TemplateResult {
    const active = this._plugins.find((p) => p.id === this._activeTab);
    return staticHtml`
      <style>
        ps-app { display: block; }
        ps-app .ps-body { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; background: var(--uwc-surface-sunken); }
        ps-app .ps-workspaces { flex: 1; min-height: 0; display: flex; flex-direction: column; }
        ps-app .ps-workspace { display: none; flex: 1; min-height: 0; overflow: hidden; }
        ps-app .ps-workspace.active { display: flex; }
        ps-app .ps-crumb { display: inline-flex; align-items: center; gap: .6rem; font: 700 1rem var(--uwc-font-display); }
        ps-app #export-sheet { --uwc-drawer-content-padding: .25rem 1rem calc(1rem + env(safe-area-inset-bottom, 0px)); }
      </style>
      <tools-frame module="proshot" .active=${this._activeTab} .nav=${this._nav}
        heading=${engine.state.photos[engine.state.currentPhoto]?.name ?? 'ProShot'}
        .dock=${this._dock} dock-active=${this._activeTab}
        @dock-select=${(e: Event) => this._onDock((e as CustomEvent<{ id: string }>).detail.id)}
        @frame-nav=${(e: Event) => this._go((e as CustomEvent<{ id: string }>).detail.id)}>

        ${this._narrow ? '' : staticHtml`<span slot="header-start" class="ps-crumb">
          <strong>${engine.state.photos[engine.state.currentPhoto]?.name ?? 'No photo yet'}</strong>
          ${engine.state.edits ? html`<uwc-tag value=${`${engine.state.edits} edit${engine.state.edits > 1 ? 's' : ''}`} severity="info" size="small"></uwc-tag>` : ''}
        </span>`}
        <uwc-selectbutton slot="header-center" size="small" label="View" .value=${this._view}
          ?disabled=${this._activeTab === 'smart-crop' || this._activeTab === 'passport-print'}
          .options=${[{ label: 'Original', value: 'before' }, { label: 'Edited', value: 'after' }, { label: 'Split', value: 'split' }]}
          @uwc-change=${(e: CustomEvent<{ value: ViewMode }>) => { if (e.detail.value) this._setView(e.detail.value); }}></uwc-selectbutton>
        <uwc-button slot="header-end" variant="secondary" text icon-only size="small" icon="zoom-in" ariaLabel=${`Zoom ${Math.round((ZOOMS[this._zoom] ?? 1) * 100)}%`}
          title=${`Zoom ${Math.round((ZOOMS[this._zoom] ?? 1) * 100)}% — click to change`} @click=${() => this._cycleZoom()}></uwc-button>
        ${this._narrow ? this._phoneHeader() : html`<uwc-splitbutton slot="header-end" label="Export" icon="download" size="small"
          .items=${[
            { label: 'JPG · high quality', icon: 'file-earmark-image', command: () => this._export('jpg') },
            { label: 'PNG · transparent', icon: 'file-earmark-image', command: () => this._export('png') },
            { label: 'Passport sheet', icon: 'file-earmark-pdf', command: () => this._export('sheet') },
          ]}
          @uwc-click=${() => this._export(this._activeTab === 'bg-studio' ? 'png' : 'jpg')}
          @uwc-item-select=${(e: CustomEvent<{ item: { command?: () => void } }>) => e.detail.item?.command?.()}></uwc-splitbutton>`}

        <div class="ps-body">
          <div class="ps-workspaces">
            ${this._plugins.map((p) => {
              const tag = unsafeStatic(p.getPanelTag());
              return staticHtml`<div class="ps-workspace ${this._activeTab === p.id ? 'active' : ''}"><${tag}></${tag}></div>`;
            })}
          </div>
        </div>

        <span slot="status-start">${this._statusActive ? this._statusMsg : `Model: U2-Net segmentation · ${this._statusMsg === 'Ready' ? 'runs on-device' : this._statusMsg}`}</span>
        <uwc-progressbar slot="status-end" size="small" style="width:120px" accessible-label="Model status"
          .value=${this._loaderVisible ? this._loaderPct : engine.state.studioResultBmp ? 100 : 0}></uwc-progressbar>
      </tools-frame>

      <uwc-dialog id="export-dialog" header="Export" description="Download your current result." width="min(420px, 96vw)">
        <uwc-stack gap="sm">
          <uwc-button fluid icon="file-earmark-image" label="JPG · high quality" @click=${() => this._export('jpg')}></uwc-button>
          <uwc-button fluid variant="secondary" outline icon="file-earmark-image" label="PNG · transparent" @click=${() => this._export('png')}></uwc-button>
          <uwc-button fluid variant="secondary" outline icon="file-earmark-pdf" label="Passport sheet" @click=${() => this._export('sheet')}></uwc-button>
        </uwc-stack>
      </uwc-dialog>

      <uwc-drawer id="export-sheet" position="bottom" sheet closable close-on-outside-click header="Export">
        <uwc-stack gap="sm">
          <uwc-button fluid icon="file-earmark-image" label="JPG · high quality" @click=${() => this._fromSheet('jpg')}></uwc-button>
          <uwc-button fluid variant="secondary" outline icon="file-earmark-image" label="PNG · transparent" @click=${() => this._fromSheet('png')}></uwc-button>
          <uwc-button fluid variant="secondary" outline icon="file-earmark-pdf" label="Passport sheet" @click=${() => this._fromSheet('sheet')}></uwc-button>
        </uwc-stack>
      </uwc-drawer>

      <ps-loader-overlay
        ?visible=${this._loaderVisible} .title=${this._loaderTitle} .desc=${this._loaderDesc}
        .sub=${this._loaderSub} .progress=${this._loaderPct}></ps-loader-overlay>
      <ps-notification-host></ps-notification-host>
    `;
  }
}

declare global { interface HTMLElementTagNameMap { 'ps-app': PsApp; } }
