import { LitElement, html, css } from 'lit';
import { customElement, state, query } from 'lit/decorators.js';
import { engine } from '../../core/engine.js';
import { applyEnhancement, downloadCanvas, bitmapFromFile } from '../../core/image-utils.js';
import type { PillDef, EnhanceParams } from '../../core/types.js';
import '../../components/ps-slider.js';
import '../../components/ps-preset-pills.js';
import '../../components/ps-collapsible-sidebar.js';
import '../../components/ps-tabbar.js';
import '../../components/ps-session-bar.js';
import { PANEL_OVERRIDES } from '../../components/panel-styles.js';

const PRESETS: Record<string, EnhanceParams> = {
  natural: { brightness: 103, contrast: 102, saturation: 105, warmth: 5,   sharpen: 0.5, blur: 0,   vignette: 10 },
  studio:  { brightness: 108, contrast: 115, saturation: 90,  warmth: -5,  sharpen: 1.0, blur: 0.3, vignette: 20 },
  crisp:   { brightness: 100, contrast: 120, saturation: 110, warmth: 0,   sharpen: 2.0, blur: 0,   vignette: 0  },
  warm:    { brightness: 105, contrast: 100, saturation: 110, warmth: 30,  sharpen: 0.5, blur: 0.2, vignette: 15 },
  cool:    { brightness: 100, contrast: 105, saturation: 95,  warmth: -25, sharpen: 0.5, blur: 0,   vignette: 10 },
  bw:      { brightness: 100, contrast: 115, saturation: 0,   warmth: 0,   sharpen: 1.0, blur: 0,   vignette: 25 },
  reset:   { brightness: 100, contrast: 100, saturation: 100, warmth: 0,   sharpen: 0,   blur: 0,   vignette: 0  },
};

const PRESET_PILLS: PillDef[] = [
  { id: 'natural', label: 'Natural' },
  { id: 'studio',  label: 'Studio'  },
  { id: 'crisp',   label: 'Crisp'   },
  { id: 'warm',    label: 'Warm'    },
  { id: 'cool',    label: 'Cool'    },
  { id: 'bw',      label: 'B&W'     },
  { id: 'reset',   label: 'Reset', icon: 'arrow-counterclockwise' },
];

@customElement('ps-enhance-panel')
export class PsEnhancePanel extends LitElement {
  @state() private _params: EnhanceParams = { ...PRESETS.reset };
  @state() private _activePreset  = '';
  @state() private _hasSource     = false;
  @state() private _hasResult     = false;

  @query('#e-canvas')       private _canvas!: HTMLCanvasElement;

  private _sourceBmp: ImageBitmap | null = null;

  connectedCallback() {
    super.connectedCallback();
    engine.bus.on('view:change', () => { if (this._sourceBmp) this._apply(); });
    engine.bus.on('session:photo', ({ bmp }) => { this._loadSource(bmp); });
    engine.bus.on('export:request', ({ kind }) => { if (engine.state.activeTab === 'enhance') this._download(kind); });
    engine.bus.on('send:to-enhance', ({ bmp }) => {
      this._loadSource(bmp);
    });
  }

  static styles = [css`
    :host { display: flex; flex: 1; overflow: hidden; min-height: 0; }
    [hidden] { display: none !important; }

    @media (min-width: 768px) { ps-collapsible-sidebar { order: 2; border-right: 0; border-left: 1px solid var(--uwc-border); } .canvas-area { order: 1; } }
    .split { display: grid; grid-template-columns: minmax(0, 1fr) 320px; height: 100%; width: 100%; overflow: hidden; }
    .section { padding: 1rem 1.1rem; border-bottom: 1px solid var(--ps-border,#252a32); }
    .section-title { font-size: 0.65rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: var(--ps-muted,#6b7280); margin-bottom: 0.75rem; }

    .canvas-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: var(--ps-bg,#0b0d0f); min-width: 0; }
    .canvas-toolbar { display: flex; align-items: center; gap: 0.5rem; padding: 0.55rem 1rem; border-bottom: 1px solid var(--ps-border,#252a32); background: var(--ps-surface,#13161a); flex-shrink: 0; flex-wrap: wrap; }
    .canvas-body { flex: 1; display: flex; align-items: center; justify-content: center; overflow: auto; padding: 2rem; }

    .placeholder { display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--ps-muted,#6b7280); gap: 1rem; min-height: 300px; min-width: 360px; max-width: 480px; border-radius: 8px; border: 1.5px dashed var(--ps-border2,#2e3440); text-align: center; padding: 2rem; }
    .placeholder .big { font-size: 3rem; opacity: 0.3; }
    .placeholder p { font-size: 0.8rem; line-height: 1.6; max-width: 260px; margin: 0; }

    .img-frame { position: relative; border-radius: 8px; overflow: hidden; box-shadow: 0 0 0 1px var(--ps-border2,#2e3440), 0 8px 32px rgba(0,0,0,0.6); }
    canvas { display: block; max-width: min(100%,700px); max-height: calc(100vh - 170px); }


    .btn-row { display: flex; gap: .5rem; margin-top: .5rem; }
    .btn-row uwc-button { flex: 1; }
    .section > uwc-button + ps-progress-bar { margin-top: .75rem; }

    @media (max-width: 767px) {
      .split { display: flex; flex-direction: column; height: auto; }
    }
  `, PANEL_OVERRIDES];

  render() {
    const p = this._params;
    return html`
      <uwc-splitter class="split" state-key="ps-split">
        <uwc-splitter-panel size="68" min-size="45">
          <div class="canvas-area">
          <div class="canvas-toolbar"><span class="spacer"></span></div>
          <div class="canvas-body">
            <div class="placeholder" ?hidden=${this._hasResult}>
              <uwc-icon class="big" name="sliders" size="3rem"></uwc-icon>
              <p>Add a photo in the Session bar to enhance tone, color, sharpness, and skin smoothing.</p>
            </div>
            <div class="img-frame" ?hidden=${!this._hasResult}>
              <canvas id="e-canvas"></canvas>
            </div>
          </div>
          <ps-session-bar></ps-session-bar>
        </div>
        </uwc-splitter-panel>
        <uwc-splitter-panel size="32" min-size="24">
          <ps-collapsible-sidebar>
          <ps-tabbar></ps-tabbar>
          <div class="section" style="padding-top:.75rem !important">
          </div>

          <div class="section">
            <div class="section-title">Quick Presets</div>
            <ps-preset-pills
              .pills=${PRESET_PILLS}
              .value=${this._activePreset}
              @ps-select=${this._onPreset}
            ></ps-preset-pills>
          </div>

          <div class="section">
            <div class="section-title">Tone &amp; Color</div>
            <ps-slider label="Brightness" min="0" max="200" .value=${p.brightness}
              @ps-change=${(e: CustomEvent) => this._setParam('brightness', e.detail.value)}></ps-slider>
            <ps-slider label="Contrast"   min="0" max="200" .value=${p.contrast}
              @ps-change=${(e: CustomEvent) => this._setParam('contrast',   e.detail.value)}></ps-slider>
            <ps-slider label="Saturation" min="0" max="200" .value=${p.saturation}
              @ps-change=${(e: CustomEvent) => this._setParam('saturation', e.detail.value)}></ps-slider>
            <ps-slider label="Warmth"     min="-50" max="50" .value=${p.warmth}
              @ps-change=${(e: CustomEvent) => this._setParam('warmth',     e.detail.value)}></ps-slider>
          </div>

          <div class="section">
            <div class="section-title">Sharpness &amp; Smoothing</div>
            <ps-slider label="Sharpen" min="0" max="3" step="0.1" .value=${p.sharpen}
              @ps-change=${(e: CustomEvent) => this._setParam('sharpen', e.detail.value)}></ps-slider>
            <ps-slider label="Denoise" min="0" max="3" step="0.1" .value=${p.blur}
              @ps-change=${(e: CustomEvent) => this._setParam('blur',    e.detail.value)}></ps-slider>
            <ps-slider label="Vignette" min="0" max="100" .value=${p.vignette}
              @ps-change=${(e: CustomEvent) => this._setParam('vignette', e.detail.value)}></ps-slider>
          </div>

        </ps-collapsible-sidebar>
        </uwc-splitter-panel>
      </uwc-splitter>
    `;
  }

  private async _onFile(e: CustomEvent) {
    const bmp = await bitmapFromFile(e.detail.file);
    this._loadSource(bmp);
  }

  private _onFileRemoved() {
    this._sourceBmp    = null;
    this._hasSource    = false;
    this._hasResult    = false;
    this._activePreset = '';
    if (this._canvas) { const ctx = this._canvas.getContext('2d'); ctx?.clearRect(0,0,this._canvas.width,this._canvas.height); }
  }

  private _loadSource(bmp: ImageBitmap): void {
    this._sourceBmp = bmp;
    this._hasSource = true;
    this.updateComplete.then(() => this._apply());
  }

  private _setParam(key: keyof EnhanceParams, value: number): void {
    engine.state.enhanced = true;
    this._params = { ...this._params, [key]: value };
    this._activePreset = '';
    this._apply();
  }

  private _onPreset(e: CustomEvent): void {
    const id: string = e.detail.id;
    const preset = PRESETS[id];
    if (!preset) return;
    this._params = { ...preset };
    this._activePreset = id === 'reset' ? '' : id;
    this._apply();
  }

  private _apply(): void {
    if (!this._sourceBmp) return;
    this.updateComplete.then(() => {
      if (this._canvas) {
        if (engine.state.view === 'before') { this._canvas.width = this._sourceBmp!.width; this._canvas.height = this._sourceBmp!.height; this._canvas.getContext('2d')!.drawImage(this._sourceBmp!, 0, 0); this._hasResult = true; return; }
        applyEnhancement(this._canvas, this._sourceBmp!, this._params);
        this._hasResult = true;
      }
    });
  }

  private _download(kind: string = 'png'): void {
    if (this._canvas && this._hasSource) {
      downloadCanvas(this._canvas, kind === 'jpg' ? 'proshot-enhanced.jpg' : 'proshot-enhanced.png', kind === 'jpg' ? 'image/jpeg' : 'image/png');
      engine.notify('Downloaded!', 'success');
    }
  }
}

declare global {
  interface HTMLElementTagNameMap { 'ps-enhance-panel': PsEnhancePanel; }
}
