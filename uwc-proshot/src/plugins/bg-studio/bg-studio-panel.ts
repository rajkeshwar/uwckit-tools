import { LitElement, html, css } from 'lit';
import { customElement, state, query } from 'lit/decorators.js';
import { engine } from '../../core/engine.js';
import { BG_GRADIENTS, renderToCanvas, downloadCanvas } from '../../core/image-utils.js';
import type { SwatchDef, BgGradientDef, ViewMode, ExportKind } from '../../core/types.js';
import '../../components/ps-slider.js';
import '../../components/ps-swatch-picker.js';
import '../../components/ps-progress-bar.js';
import '../../components/ps-collapsible-sidebar.js';
import '../../components/ps-tabbar.js';
import '../../components/ps-session-bar.js';
import { PANEL_OVERRIDES } from '../../components/panel-styles.js';

const SWATCHES: SwatchDef[] = [
  { color: '#ffffff', label: 'White' },
  { color: '#f1f5f9', label: 'Light Gray' },
  { color: '#dbeafe', label: 'Soft Blue' },
  { color: '#dcfce7', label: 'Soft Green' },
  { color: '#1e293b', label: 'Navy' },
  { color: '#0f172a', label: 'Dark Navy' },
  { color: 'transparent', label: 'Transparent (PNG)', transparent: true },
];

@customElement('ps-bg-studio-panel')
export class PsBgStudioPanel extends LitElement {
  @state() private _bgColor     = '#ffffff';
  @state() private _bgGradient  = 'none';
  @state() private _feather     = 0;
  @state() private _progress    = 0;
  @state() private _progMsg     = '';
  @state() private _progVisible = false;
  @state() private _hasSource   = false;
  @state() private _hasResult   = false;
  @state() private _dimLabel    = '';

  @query('#canvas-body') private _canvasBody!: HTMLElement;

  private _origBmp:   ImageBitmap | null = null;
  private _resultBmp: ImageBitmap | null = null;
  private _dlCanvas:  HTMLCanvasElement | null = null;

  private readonly _onPhoto = ({ bmp }: { bmp: ImageBitmap }) => this._loadPhoto(bmp);
  private readonly _onView = ({ view }: { view: ViewMode }) => this._applyView(view);
  private readonly _onExport = ({ kind }: { kind: ExportKind }) => { if (engine.state.activeTab === 'bg-studio' && kind !== 'sheet') this._download(kind); };

  connectedCallback(): void {
    super.connectedCallback();
    engine.bus.on('session:photo', this._onPhoto);
    engine.bus.on('view:change', this._onView);
    engine.bus.on('export:request', this._onExport);
  }
  disconnectedCallback(): void {
    engine.bus.off('session:photo', this._onPhoto);
    engine.bus.off('view:change', this._onView);
    engine.bus.off('export:request', this._onExport);
    super.disconnectedCallback();
  }

  static styles = [css`
    :host {
      display: flex;
      flex: 1;
      overflow: hidden;
      min-height: 0;
    }
    /* ── [hidden] override — Shadow DOM CSS overrides UA display:none ── */
    [hidden] { display: none !important; }

    /* ── Layout ── */
    @media (min-width: 768px) { ps-collapsible-sidebar { order: 2; border-right: 0; border-left: 1px solid var(--uwc-border); } .canvas-area { order: 1; } }
    .split { display: grid; grid-template-columns: minmax(0, 1fr) 320px; height: 100%; width: 100%; overflow: hidden; }

    .section { padding: 1rem 1.1rem; border-bottom: 1px solid var(--ps-border, #252a32); }
    .section-title {
      font-size: 0.65rem; font-weight: 700; letter-spacing: 0.12em;
      text-transform: uppercase; color: var(--ps-muted, #6b7280); margin-bottom: 0.75rem;
    }

    /* ── Canvas Area ── */
    .canvas-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; background: var(--ps-bg, #0b0d0f); min-width: 0; }
    .canvas-toolbar {
      display: flex; align-items: center; gap: 0.5rem;
      padding: 0.55rem 1rem; border-bottom: 1px solid var(--ps-border, #252a32);
      background: var(--ps-surface, #13161a); flex-shrink: 0; flex-wrap: wrap;
    }
    .spacer { flex: 1; }
    .canvas-body { flex: 1; display: flex; align-items: center; justify-content: center; overflow: auto; padding: 2rem; }
    .canvas-body::-webkit-scrollbar { width: 6px; height: 6px; }
    .canvas-body::-webkit-scrollbar-thumb { background: var(--ps-border2, #2e3440); border-radius: 4px; }

    /* ── Chips ── */

    /* ── Placeholder ── */
    .placeholder {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      color: var(--ps-muted,#6b7280); gap: 1rem; min-height: 300px; min-width: 360px;
      max-width: 480px; border-radius: 8px; border: 1.5px dashed var(--ps-border2,#2e3440);
      text-align: center; padding: 2rem;
    }
    .placeholder .big { font-size: 3rem; opacity: 0.3; }
    .placeholder p { font-size: 0.8rem; line-height: 1.6; max-width: 260px; margin: 0; }

    /* ── Before/After ── */
    .img-frame { position: relative; border-radius: 8px; overflow: hidden; box-shadow: 0 0 0 1px var(--ps-border2,#2e3440), 0 8px 32px rgba(0,0,0,0.6); }
    .img-frame.checkerboard {
      background-image: repeating-conic-gradient(#1e2228 0% 25%,#15181d 0% 50%);
      background-size: 20px 20px;
    }
    .ba-wrap { position: relative; user-select: none; display: flex; }
    .ba-wrap canvas { display: block; max-width: min(100%,700px); max-height: calc(100vh - 170px); width: auto; height: auto; }
    .ba-after { position: absolute; inset: 0; overflow: hidden; }
    .ba-after canvas { position: absolute; top: 0; left: 0; height: 100%; width: 100%; object-fit: contain; object-position: left; }
    .ba-divider { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--ps-accent,#22d3c8); cursor: ew-resize; z-index: 10; }
    .ba-handle {
      position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%);
      width: 32px; height: 32px; border-radius: 50%; background: var(--ps-accent,#22d3c8);
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.5); font-size: 0.7rem;
      color: var(--ps-bg,#0b0d0f); font-weight: 700;
    }

    /* ── Gradient Presets ── */
    .gradient-presets { display: grid; grid-template-columns: repeat(4,1fr); gap: 0.35rem; margin-top: 0.3rem; }
    .grad-preset { aspect-ratio: 1; border-radius: 4px; cursor: pointer; border: 2px solid transparent; transition: border-color 0.15s; overflow: hidden; }
    .grad-preset:hover, .grad-preset.active { border-color: var(--ps-accent,#22d3c8); }
    .grad-none { background: var(--ps-panel,#1a1e24); display: flex; align-items: center; justify-content: center; font-size: 0.6rem; color: #999; font-weight: 600; }



    /* ── Dim label ── */
    .dim-label { font-size: 0.68rem; color: var(--ps-muted,#6b7280); }

    .btn-row { display: flex; gap: .5rem; margin-top: .5rem; }
    .btn-row uwc-button { flex: 1; }
    .section > uwc-button + ps-progress-bar { margin-top: .75rem; }

    @media (max-width: 767px) {
      .split { display: flex; flex-direction: column; height: auto; }
      .canvas-body { padding: 1rem; }
      .placeholder { min-width: 0; width: 100%; }
    }
  `, PANEL_OVERRIDES];

  private get _preset(): string {
    if (this._bgGradient !== 'none') return 'custom';
    const c = this._bgColor.toLowerCase();
    return c === '#ffffff' ? 'white' : c === '#e8ecf8' ? 'studio' : c === '#2f6fe4' ? 'blue' : 'custom';
  }

  private _setPreset(v: string): void {
    const map: Record<string, string> = { white: '#ffffff', studio: '#e8ecf8', blue: '#2f6fe4' };
    if (!map[v]) return;
    this._bgGradient = 'none'; this._bgColor = map[v]!; this._updateBg();
  }

  render() {
    const gradients: BgGradientDef[] = BG_GRADIENTS;
    return html`
      <uwc-splitter class="split" state-key="ps-split">
        <uwc-splitter-panel size="68" min-size="45">
          <div class="canvas-area">
          <div class="canvas-toolbar">
            <span class="spacer"></span>
            <span class="dim-label">${this._dimLabel}</span>
          </div>
          <div class="canvas-body" id="canvas-body">
            <div class="placeholder" ?hidden=${this._hasSource}>
              <uwc-icon class="big" name="stars" size="3rem"></uwc-icon>
              <p>Add a photo from the Session bar below to get started.<br>The AI model runs entirely in your browser.</p>
            </div>
          </div>
          <ps-session-bar></ps-session-bar>
        </div>
        </uwc-splitter-panel>
        <uwc-splitter-panel size="32" min-size="24">
          <ps-collapsible-sidebar>
          <ps-tabbar></ps-tabbar>
          <div class="section" style="padding-top:.75rem !important">
            ${this._hasResult
              ? html`<uwc-message severity="success" text="Subject detected · edges refined"></uwc-message>`
              : html`<uwc-message severity="info" text=${this._hasSource ? 'Photo ready — remove the background to begin.' : 'No photo yet — add one in the Session bar.'}></uwc-message>`}
          </div>

          <div class="section">
            <uwc-button fluid icon="stars" ?disabled=${!this._hasSource} @click=${this._process}>Remove background (AI)</uwc-button>
            <ps-progress-bar .value=${this._progress} .message=${this._progMsg} .visible=${this._progVisible}></ps-progress-bar>
          </div>

          <div class="section">
            <span class="label">Presets</span>
            <uwc-selectbutton fluid size="small" label="Background preset" .value=${this._preset}
              .options=${[{ label: 'White', value: 'white' }, { label: 'Studio', value: 'studio' }, { label: 'Blue', value: 'blue' }, { label: 'Custom', value: 'custom' }]}
              @uwc-change=${(e: CustomEvent<{ value: string }>) => this._setPreset(e.detail.value)}></uwc-selectbutton>
          </div>

          <div class="section">
            <span class="label">Colour</span>
            <ps-swatch-picker .swatches=${SWATCHES} .value=${this._bgColor} showCustom
              @ps-color-change=${(e: CustomEvent) => { this._bgGradient = 'none'; this._bgColor = e.detail.color; this._updateBg(); }}></ps-swatch-picker>
          </div>

          <div class="section">
            <ps-slider label="Edge feather" min="0" max="10" .value=${this._feather}
              @ps-change=${(e: CustomEvent) => { this._feather = e.detail.value; if (this._hasResult) this._showResult(); }}></ps-slider>
          </div>

          <div class="section">
            <uwc-accordion>
              <uwc-accordion-panel header="Gradient backgrounds">
                <div class="gradient-presets">
                  ${gradients.map(g => html`
                    <div class="grad-preset ${g.id === 'none' ? 'grad-none' : ''} ${this._bgGradient === g.id ? 'active' : ''}"
                      style=${g.css !== 'none' ? `background:${g.css}` : ''} title=${g.label}
                      @click=${() => { this._bgGradient = g.id; this._updateBg(); }}>${g.id === 'none' ? 'NONE' : ''}</div>`)}
                </div>
              </uwc-accordion-panel>
            </uwc-accordion>
          </div>

          <div class="section">
            <span class="label">Next step</span>
            <div class="btn-row">
              <uwc-button fluid variant="secondary" outline size="small" icon="crop" ?disabled=${!this._hasResult} @click=${this._sendToCrop}>Smart crop</uwc-button>
              <uwc-button fluid variant="secondary" outline size="small" icon="magic" ?disabled=${!this._hasSource} @click=${this._sendToEnhance}>Enhance</uwc-button>
            </div>
          </div>
        </ps-collapsible-sidebar>
        </uwc-splitter-panel>
      </uwc-splitter>
    `;
  }

  private _loadPhoto(bmp: ImageBitmap): void {
    this._origBmp = bmp;
    engine.state.studioOriginalBmp = bmp;
    this._resultBmp = null;
    this._hasSource = true;
    this._hasResult = false;
    this._dlCanvas = null;
    this._progVisible = false;
    this._dimLabel = `${bmp.width} × ${bmp.height}px`;
    this._showOriginal();
  }

  /** Header view switch: Original · Edited · Split. */
  private _applyView(view: ViewMode): void {
    const body = this._canvasBody;
    const after = body?.querySelector('.ba-after') as HTMLElement | null;
    const div = body?.querySelector('.ba-divider') as HTMLElement | null;
    if (!after || !div) return;
    after.style.display = view === 'before' ? 'none' : '';
    div.style.display = view === 'split' ? '' : 'none';
    after.style.clipPath = view === 'split' ? 'inset(0 0 0 50%)' : 'none';
    div.style.left = '50%';
  }

  private _showOriginal(): void {
    const body = this._canvasBody;
    if (!body || !this._origBmp) return;
    body.querySelectorAll('.img-frame').forEach(el => el.remove());

    const frame = document.createElement('div');
    frame.className = 'img-frame checkerboard';
    const c = document.createElement('canvas');
    c.width = this._origBmp.width;
    c.height = this._origBmp.height;
    c.getContext('2d')!.drawImage(this._origBmp, 0, 0);
    c.style.maxWidth = 'min(100%,700px)';
    c.style.maxHeight = 'calc(100vh - 170px)';
    frame.appendChild(c);
    body.appendChild(frame);
  }

  private _showResult(): void {
    if (!this._origBmp || !this._resultBmp) return;
    const body = this._canvasBody;
    body.querySelectorAll('.img-frame').forEach(el => el.remove());

    const frame = document.createElement('div');
    frame.className = 'img-frame checkerboard';

    // Before/After slider
    const baWrap = document.createElement('div');
    baWrap.className = 'ba-wrap';

    const before = document.createElement('canvas');
    before.width = this._origBmp.width;
    before.height = this._origBmp.height;
    before.getContext('2d')!.drawImage(this._origBmp, 0, 0);
    baWrap.appendChild(before);

    const afterDiv = document.createElement('div');
    afterDiv.className = 'ba-after';
    const afterCanvas = document.createElement('canvas');
    renderToCanvas(afterCanvas, this._resultBmp, this._bgColor, this._bgGradient, this._feather);
    afterDiv.appendChild(afterCanvas);
    baWrap.appendChild(afterDiv);

    const divider = document.createElement('div');
    divider.className = 'ba-divider';
    const handle = document.createElement('div');
    handle.className = 'ba-handle';
    handle.innerHTML = '<uwc-icon name="arrow-left-right" size="16px"></uwc-icon>';
    divider.appendChild(handle);
    baWrap.appendChild(divider);

    this._initBaDrag(baWrap, afterDiv, divider, 50);
    queueMicrotask(() => this._applyView(engine.state.view));

    frame.appendChild(baWrap);

    // Download canvas
    this._dlCanvas = document.createElement('canvas');
    renderToCanvas(this._dlCanvas, this._resultBmp, this._bgColor, this._bgGradient, this._feather);

    // Store result ref on frame for bg updates
    (frame as any)._resultBmp = this._resultBmp;
    (frame as any)._afterCanvas = afterCanvas;

    body.appendChild(frame);
  }

  private _initBaDrag(wrap: HTMLElement, afterDiv: HTMLElement, divider: HTMLElement, initPct: number): void {
    const setDiv = (p: number) => {
      const pct = Math.max(2, Math.min(98, p));
      divider.style.left = pct + '%';
      afterDiv.style.clipPath = `inset(0 0 0 ${pct}%)`;
    };
    setDiv(initPct);
    let dragging = false;
    divider.addEventListener('mousedown', () => dragging = true);
    document.addEventListener('mouseup',  () => dragging = false);
    document.addEventListener('mousemove', e => {
      if (!dragging) return;
      const r = wrap.getBoundingClientRect();
      setDiv(((e.clientX - r.left) / r.width) * 100);
    });
    divider.addEventListener('touchstart', () => dragging = true, { passive: true });
    document.addEventListener('touchend',  () => dragging = false);
    document.addEventListener('touchmove', e => {
      if (!dragging) return;
      const r = wrap.getBoundingClientRect();
      setDiv(((e.touches[0].clientX - r.left) / r.width) * 100);
    }, { passive: true });
  }

  private _updateBg(): void {
    if (!this._resultBmp) return;
    const frame = this._canvasBody?.querySelector('.img-frame') as any;
    if (!frame || !frame._resultBmp) return;
    if (frame._afterCanvas) renderToCanvas(frame._afterCanvas, frame._resultBmp, this._bgColor, this._bgGradient);
    if (this._dlCanvas) renderToCanvas(this._dlCanvas, this._resultBmp, this._bgColor, this._bgGradient);
  }

  private async _process(): Promise<void> {
    if (!this._origBmp) return;

    this._progVisible = true;
    this._progress = 5;
    this._progMsg  = 'Loading AI model…';
    engine.state.setStatus('Processing…', true);
    engine.showLoader('Removing Background', 'Running U2-Net AI model in your browser. First load fetches ~10MB model.');

    try {
      const { removeBackground } = await import('@imgly/background-removal');

      const oc = new OffscreenCanvas(this._origBmp.width, this._origBmp.height);
      oc.getContext('2d')!.drawImage(this._origBmp, 0, 0);
      const inputBlob = await oc.convertToBlob({ type: 'image/png' });

      engine.updateLoader(10, 'Preparing image…');
      this._progress = 10;

      const resultBlob = await removeBackground(inputBlob, {
        progress: (key: string, current: number, total: number) => {
          const pct = 10 + Math.round((current / total) * 82);
          const lbl = key?.includes('fetch')     ? `Downloading model: ${Math.round((current / total) * 100)}%`
                    : key?.includes('inference') ? `Running AI: ${Math.round((current / total) * 100)}%`
                    : `Processing: ${Math.round((current / total) * 100)}%`;
          this._progress = pct;
          this._progMsg  = lbl;
          engine.updateLoader(pct, lbl);
        }
      } as any);

      this._resultBmp = await createImageBitmap(resultBlob);
      engine.state.studioResultBmp = this._resultBmp;
      this._progress = 100;
      this._progMsg  = 'Done!';

      this._showResult();
      this._hasResult = true;
      engine.hideLoader();
      engine.state.setStatus('Ready', false);
      engine.notify('Background removed successfully!', 'success');

    } catch (err: any) {
      this._progMsg = 'Error: ' + err.message;
      engine.hideLoader();
      engine.state.setStatus('Error', false);
      engine.notify(err.message, 'error');
      console.error(err);
    }
  }

  private _download(kind: ExportKind = 'png'): void {
    if (!this._dlCanvas) { engine.notify('Remove the background first, then export.', 'info'); return; }
    downloadCanvas(this._dlCanvas, kind === 'jpg' ? 'proshot-headshot.jpg' : 'proshot-headshot.png', kind === 'jpg' ? 'image/jpeg' : 'image/png');
    engine.notify('Downloaded!', 'success');
  }

  private async _sendToCrop(): Promise<void> {
    if (!this._resultBmp) return;
    engine.bus.emit('send:to-crop', { bmp: this._resultBmp });
    engine.switchTab('smart-crop');
    engine.notify('Sent to Smart Crop', 'success');
  }

  private _sendToEnhance(): void {
    const bmp = this._resultBmp || this._origBmp;
    if (!bmp) return;
    engine.bus.emit('send:to-enhance', { bmp });
    engine.switchTab('enhance');
    engine.notify('Sent to Enhance', 'success');
  }
}

declare global {
  interface HTMLElementTagNameMap { 'ps-bg-studio-panel': PsBgStudioPanel; }
}
