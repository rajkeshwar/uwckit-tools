import type { IPlugin, IEngine } from './types.js';
import type { NotificationType } from './types.js';
import { EventBus } from './event-bus.js';
import { AppState } from './app-state.js';
import { bitmapFromFile } from './image-utils.js';

/**
 * Engine — the application core.
 *
 * SOLID principles applied:
 * - Open/Closed: new plugins register themselves without touching the engine.
 * - Dependency Inversion: plugins depend on IEngine, not the concrete class.
 * - Single Responsibility: orchestrates tabs/plugins, delegates state to AppState.
 */
export class Engine implements IEngine {
  readonly bus   = new EventBus();
  readonly state = new AppState(this.bus);

  private readonly _plugins = new Map<string, IPlugin>();
  private _tabSwitchCallback?: (pluginId: string) => void;

  registerPlugin(plugin: IPlugin): void {
    if (this._plugins.has(plugin.id)) {
      console.warn(`[Engine] Plugin "${plugin.id}" is already registered.`);
      return;
    }
    this._plugins.set(plugin.id, plugin);
    plugin.register(this);
  }

  getPlugins(): IPlugin[] {
    return [...this._plugins.values()];
  }

  switchTab(pluginId: string): void {
    this.state.activeTab = pluginId;
    this._tabSwitchCallback?.(pluginId);
  }

  /** Called by the shell component to hook tab rendering */
  onTabSwitch(cb: (pluginId: string) => void): void {
    this._tabSwitchCallback = cb;
    this.bus.on('tab:switch', ({ tabId }) => cb(tabId));
  }

  /** Add photos to the shared session and open the last one. */
  async addPhotos(files: File[]): Promise<void> {
    for (const f of files) {
      const bmp = await bitmapFromFile(f);
      const c = document.createElement('canvas');
      const k = 120 / Math.max(bmp.width, bmp.height);
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
      this.state.photos = [...this.state.photos, { name: f.name, bmp, thumb: c.toDataURL('image/jpeg', 0.7) }];
    }
    if (files.length) this.selectPhoto(this.state.photos.length - 1);
  }

  selectPhoto(i: number): void {
    const ph = this.state.photos[i];
    if (!ph) return;
    this.state.currentPhoto = i;
    this.state.fileName = ph.name;
    this.state.enhanced = false;
    this.bus.emit('session:photo', { bmp: ph.bmp, name: ph.name });
    this.bus.emit('session:change', {});
  }

  notify(msg: string, type: NotificationType = 'info'): void {
    this.bus.emit('notify', { msg, type });
  }

  showLoader(title: string, desc: string): void {
    this.bus.emit('loader:show', { title, desc });
  }

  updateLoader(pct: number, msg: string): void {
    this.bus.emit('loader:update', { pct, msg });
  }

  hideLoader(): void {
    this.bus.emit('loader:hide', {});
  }
}

/** Singleton engine instance shared across the whole app */
export const engine = new Engine();
