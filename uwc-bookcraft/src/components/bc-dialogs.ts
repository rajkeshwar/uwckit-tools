// ═══════════════════════════════════════════════════════════════
//  <bc-dialogs> — all uwc-dialog overlays: print tip, AI guide,
//  image insert, page header image, and watermark. Owns the upload /
//  compression logic and applies header & watermark via the
//  AppController. Light DOM.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { imageStore } from '../core/images.js';

interface UwcDropdown extends HTMLElement { options: { label: string; value: string }[]; value: string; }
interface ValueEl extends HTMLElement { value: string; }

export class BcDialogs extends LitElement {
  private imgFileCache: File | null = null;
  private currentImgId: string | null = null;
  private hdrTempBlob: Blob | null = null;
  private hdrTempUrl: string | null = null;
  private wmTempBlob: Blob | null = null;
  private wmTempUrl: string | null = null;

  createRenderRoot(): HTMLElement { return this; }

  firstUpdated(): void {
    this.setupImgModal();
    this.setupHeaderModal();
    this.setupWatermarkModal();
    void this.wireDropdown();
  }

  private $(id: string): HTMLElement | null { return this.querySelector('#' + id); }

  private async wireDropdown(): Promise<void> {
    await customElements.whenDefined('uwc-dropdown');
    const dd = this.$('img-maxw') as UwcDropdown | null;
    if (dd) {
      dd.options = [
        { label: '400 px', value: '400' },
        { label: '600 px', value: '600' },
        { label: '800 px', value: '800' },
        { label: '1200 px', value: '1200' },
      ];
      dd.value = '800';
    }
  }

  // ── Image dialog ───────────────────────────────────────────
  private setupImgModal(): void {
    const zone = this.$('img-upload-zone');
    const fi = this.$('img-file') as HTMLInputElement | null;
    fi?.addEventListener('change', (e) => this.handleImgFile((e.target as HTMLInputElement).files?.[0]));
    zone?.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
    zone?.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone?.addEventListener('drop', (e) => {
      e.preventDefault(); zone.classList.remove('dragover');
      const f = (e as DragEvent).dataTransfer?.files?.[0];
      if (f?.type.startsWith('image/')) this.handleImgFile(f);
    });
    (this.$('img-q') as HTMLInputElement | null)?.addEventListener('input', (e) => {
      const v = (e.target as HTMLInputElement).value;
      const out = this.$('img-q-val'); if (out) out.textContent = v + '%';
    });
    ['img-alt', 'img-caption'].forEach((id) =>
      this.$(id)?.addEventListener('uwc-input', () => this.buildImgMD()));
  }

  private handleImgFile(file?: File | null): void {
    if (!file) return;
    this.imgFileCache = file;
    const show = (id: string, disp: string) => { const el = this.$(id); if (el) el.style.display = disp; };
    show('img-upload-zone', 'none');
    show('img-settings-wrap', 'block');
    show('img-copy-btn', '');
    show('img-recompress-btn', '');
    this.processImg();
  }

  private processImg(): void {
    if (!this.imgFileCache) return;
    const maxW = parseInt((this.$('img-maxw') as UwcDropdown | null)?.value ?? '800') || 800;
    const quality = parseInt((this.$('img-q') as HTMLInputElement).value) / 100;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxW) { h = Math.round((h * maxW) / w); w = maxW; }
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d')!.drawImage(img, 0, 0, w, h);
        const mime = this.imgFileCache!.type === 'image/png' ? 'image/png' : 'image/jpeg';
        cv.toBlob((blob) => {
          if (!blob) return;
          const id = imageStore.add(blob, mime, w, h);
          this.currentImgId = id;
          (this.$('img-thumb') as HTMLImageElement).src = imageStore.get(id)!.blobUrl;
          const kb = Math.round(blob.size / 1024);
          const meta = this.$('img-meta');
          if (meta) meta.innerHTML =
            `<strong>Size:</strong> ${w}×${h} px<br><strong>File:</strong> ~${kb} KB<br><strong>Format:</strong> ${mime.split('/')[1]!.toUpperCase()}<br><em style="color:var(--green);font-size:10px">✓ Stored as blob (lightweight)</em>`;
          this.buildImgMD();
          controller.setStatus(`Image ready: ${w}×${h}, ~${kb} KB`);
        }, mime, quality);
      };
      img.src = e.target!.result as string;
    };
    reader.readAsDataURL(this.imgFileCache);
  }

  private buildImgMD(): void {
    if (!this.currentImgId) return;
    const alt = ((this.$('img-alt') as ValueEl | null)?.value.trim() || '') || 'image';
    const caption = (this.$('img-caption') as ValueEl | null)?.value.trim() || '';
    let md = `![${alt}](img:${this.currentImgId})`;
    if (caption) md = `:::figure{${caption}}\n${md}\n:::`;
    const out = this.$('img-md-out') as ValueEl | null;
    if (out) out.value = md;
  }

  private copyImgMd(): void {
    this.buildImgMD();
    const val = (this.$('img-md-out') as ValueEl | null)?.value ?? '';
    if (!val) return;
    navigator.clipboard.writeText(val).then(() => {
      controller.showToast('Markdown copied — paste it into the editor', 'success');
      controller.closeModal('img-modal');
      this.resetImgModal();
    }).catch(() => {
      const tmp = document.createElement('textarea');
      tmp.value = val;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
      controller.showToast('Copied!', 'success');
    });
  }

  private resetImgModal(): void {
    this.imgFileCache = null; this.currentImgId = null;
    const set = (id: string, disp: string) => { const el = this.$(id); if (el) el.style.display = disp; };
    set('img-upload-zone', '');
    set('img-settings-wrap', 'none');
    set('img-copy-btn', 'none');
    set('img-recompress-btn', 'none');
    (this.$('img-file') as HTMLInputElement).value = '';
    const alt = this.$('img-alt') as ValueEl | null; if (alt) alt.value = '';
    const cap = this.$('img-caption') as ValueEl | null; if (cap) cap.value = '';
    const q = this.$('img-q') as HTMLInputElement; q.value = '75';
    const qv = this.$('img-q-val'); if (qv) qv.textContent = '75%';
  }

  // ── Header dialog ──────────────────────────────────────────
  private setupHeaderModal(): void {
    const fi = this.$('hdr-file') as HTMLInputElement | null;
    const zone = this.$('hdr-upload-zone');
    fi?.addEventListener('change', (e) => this.handleHdrFile((e.target as HTMLInputElement).files?.[0]));
    zone?.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
    zone?.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone?.addEventListener('drop', (e) => {
      e.preventDefault(); zone.classList.remove('dragover');
      const f = (e as DragEvent).dataTransfer?.files?.[0];
      if (f?.type.startsWith('image/')) this.handleHdrFile(f);
    });
  }

  private handleHdrFile(file?: File | null): void {
    if (!file) return;
    this.hdrTempBlob = file;
    this.hdrTempUrl = URL.createObjectURL(file);
    (this.$('hdr-preview-img') as HTMLImageElement).src = this.hdrTempUrl;
    const wrap = this.$('hdr-preview-wrap'); if (wrap) wrap.style.display = '';
  }

  private applyHeaderImage(): void {
    if (!this.hdrTempBlob || !this.hdrTempUrl) {
      controller.showToast('Please upload a header image first', 'warn');
      return;
    }
    controller.setHeader(this.hdrTempBlob, this.hdrTempUrl);
    const rm = this.$('hdr-remove-btn'); if (rm) rm.style.display = '';
    controller.closeModal('header-modal');
    controller.showToast('Header applied to all pages (except cover)', 'success');
    controller.setStatus('Header applied');
  }

  private removeHeaderImage(): void {
    this.hdrTempBlob = null; this.hdrTempUrl = null;
    controller.removeHeader();
    const wrap = this.$('hdr-preview-wrap'); if (wrap) wrap.style.display = 'none';
    const rm = this.$('hdr-remove-btn'); if (rm) rm.style.display = 'none';
    controller.closeModal('header-modal');
    controller.setStatus('Header image removed');
  }

  // ── Watermark dialog ───────────────────────────────────────
  private setupWatermarkModal(): void {
    const fi = this.$('wm-file') as HTMLInputElement | null;
    const zone = this.$('wm-upload-zone');
    fi?.addEventListener('change', (e) => this.handleWmFile((e.target as HTMLInputElement).files?.[0]));
    zone?.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
    zone?.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone?.addEventListener('drop', (e) => {
      e.preventDefault(); zone.classList.remove('dragover');
      const f = (e as DragEvent).dataTransfer?.files?.[0];
      if (f?.type.startsWith('image/')) this.handleWmFile(f);
    });
    (this.$('wm-opacity') as HTMLInputElement | null)?.addEventListener('input', (e) => {
      const v = (e.target as HTMLInputElement).value;
      const out = this.$('wm-opacity-val'); if (out) out.textContent = v + '%';
    });
  }

  private handleWmFile(file?: File | null): void {
    if (!file) return;
    this.wmTempBlob = file;
    this.wmTempUrl = URL.createObjectURL(file);
    (this.$('wm-preview-img') as HTMLImageElement).src = this.wmTempUrl;
    const wrap = this.$('wm-preview-wrap'); if (wrap) wrap.style.display = '';
  }

  private applyWatermark(): void {
    if (!this.wmTempBlob || !this.wmTempUrl) {
      controller.showToast('Please upload a watermark image first', 'warn');
      return;
    }
    const rotate = (this.$('wm-rotate') as HTMLInputElement).checked;
    const opacity = parseInt((this.$('wm-opacity') as HTMLInputElement).value) / 100;
    controller.setWatermark(this.wmTempBlob, this.wmTempUrl, rotate, opacity);
    const rm = this.$('wm-remove-btn'); if (rm) rm.style.display = '';
    controller.closeModal('watermark-modal');
    controller.showToast('Watermark applied to all pages (except cover)', 'success');
    controller.setStatus('Watermark applied');
  }

  private removeWatermark(): void {
    this.wmTempBlob = null; this.wmTempUrl = null;
    controller.removeWatermark();
    const wrap = this.$('wm-preview-wrap'); if (wrap) wrap.style.display = 'none';
    const rm = this.$('wm-remove-btn'); if (rm) rm.style.display = 'none';
    controller.closeModal('watermark-modal');
    controller.setStatus('Watermark removed');
  }

  render(): TemplateResult {
    const c = controller;
    return html`
      <!-- PRINT-TIP DIALOG -->
      <uwc-dialog id="printTipOverlay" header="Before you print — one quick step" width="430px">
        <ul class="print-tip-steps">
          <li><span class="snum">1</span>When the print dialog opens, click <code>More settings</code></li>
          <li><span class="snum">2</span>Uncheck <code>Headers and footers</code> to remove URLs &amp; page info</li>
          <li><span class="snum">3</span>Set <code>Margins</code> to <code>None</code> for a clean edge-to-edge output</li>
          <li><span class="snum">4</span>Click <code>Save / Print</code> — done!</li>
        </ul>
        <div slot="footer" class="print-tip-actions">
          <uwc-button variant="secondary" @click=${() => c.closeModal('printTipOverlay')}>Cancel</uwc-button>
          <uwc-button variant="primary" icon="printer" @click=${() => { c.closeModal('printTipOverlay'); c.doPrint(); }}>Open Print Dialog</uwc-button>
        </div>
      </uwc-dialog>

      <!-- AI GUIDE DIALOG -->
      <uwc-dialog id="ai-guide-modal" header="Generate with AI — Book, Question or Notes" width="min(1040px, 96vw)">
        <uwc-stack gap="md">
          <div class="ai-hero">
            <div class="ai-hero-glow"></div>
            <uwc-stack align="center" gap="md" style="position:relative">
              <uwc-icon name="stars" size="22px" color="#c084fc"></uwc-icon>
              <h2 class="ai-hero-title">AI-Powered Document Creation</h2>
              <p class="ai-hero-sub">Download the instruction file and upload it to any AI. It will ask whether you want a <strong>Book</strong>, a <strong>Question paper</strong>, or <strong>Notes</strong>, then generate it in the right BookCraft format — ready to paste in.</p>
              <uwc-button variant="primary" label="Download AI Instruction File" icon="download" icon-pos="left"
                @click=${() => c.downloadAIInstructions()}></uwc-button>
              <p class="ai-hero-hint">Works with ChatGPT · Claude · Gemini · Copilot · any AI</p>
            </uwc-stack>
          </div>

          <uwc-box pad="md" style="border-bottom:1px solid var(--popup-border)">
            <p class="ai-steps-title">How it works</p>
            <uwc-stack gap="xs" pad="lg">
              <uwc-message variant="simple" severity="info"
                text="Step 1 — Download the instruction file"
                detail="Click the button above to save bookcraft-ai-instructions.md to your device."></uwc-message>
              <uwc-message variant="simple" severity="info"
                text="Step 2 — Upload it to your AI"
                detail="Open ChatGPT, Claude, Gemini, or any AI assistant and attach the file."></uwc-message>
              <uwc-message variant="simple" severity="info"
                text="Step 3 — The AI asks: Book, Question or Notes?"
                detail='It will prompt you to choose a format. Reply with your choice and topic — e.g. "Question paper — Class 5 Maths unit test" or "Book on Core Java".'></uwc-message>
              <uwc-message variant="simple" severity="success"
                text="Step 4 — Paste into BookCraft &amp; Export"
                detail="Copy the AI's Markdown, pick the matching mode in the header (Book / Question / Notes), paste it in, then Export as PDF, HTML or EPUB."></uwc-message>
            </uwc-stack>
          </uwc-box>

          <uwc-box pad="md">
            <p class="ai-tags-title">Tags by format</p>
            <uwc-grid cols="1 sm:2 md:3" gap="md">
              <uwc-card title="Book" outline>
                <uwc-icon slot="eyebrow" name="book" tile="warning" size="1.1rem"></uwc-icon>
                <uwc-stack gap="sm">
                  ${this.tagRow(':::cover ... :::', 'warning', 'Cover page')}
                  ${this.tagRow(':::toc:::', 'warning', 'Table of contents')}
                  ${this.tagRow(':::chapter{N} ... :::', 'warning', 'Chapter header')}
                  ${this.tagRow(':::pagebreak:::', 'warning', 'New page')}
                </uwc-stack>
              </uwc-card>
              <uwc-card title="Question" outline>
                <uwc-icon slot="eyebrow" name="patch-question" tile="info" size="1.1rem"></uwc-icon>
                <uwc-stack gap="sm">
                  ${this.tagRow(':::paper ... :::', 'info', 'Exam header (school optional)')}
                  ${this.tagRow(':::section{...}:::', 'info', 'Section banner')}
                  ${this.tagRow('[[blank]]', 'info', 'Fill-in blank')}
                  ${this.tagRow(':::answer{N}:::', 'info', 'Ruled answer lines')}
                  ${this.tagRow(':::match ... :::', 'info', 'Match the following')}
                  ${this.tagRow(':::sums{+} ... :::', 'info', 'Row of math sums')}
                  ${this.tagRow(':::pyramid ... :::', 'info', 'Addition pyramid')}
                  ${this.tagRow(':::shapes ... :::', 'info', 'Name the shapes')}
                  ${this.tagRow(':::mcq ... :::', 'info', 'Multiple choice')}
                  ${this.tagRow(':::result:::', 'info', 'Marks / signature box')}
                </uwc-stack>
              </uwc-card>
              <uwc-card title="Notes &amp; shared" outline>
                <uwc-icon slot="eyebrow" name="journal-text" tile="success" size="1.1rem"></uwc-icon>
                <uwc-stack gap="sm">
                  ${this.tagRow(':::info / :::tip ...', 'success', 'Callout boxes')}
                  ${this.tagRow(':::two-col ... :::', 'success', 'Two columns')}
                  ${this.tagRow(':::figure{cap} ... :::', 'success', 'Image + caption')}
                  ${this.tagRow('```mermaid ...', 'success', 'Flowchart / diagram')}
                  ${this.tagRow('==text==', 'primary', 'Highlight')}
                  ${this.tagRow('[[kbd: Key]]', 'primary', 'Keyboard badge')}
                  <span style="font-size:10px;color:var(--muted)">Notes = these + headings/lists/tables, compact (no cover, TOC or page breaks).</span>
                </uwc-stack>
              </uwc-card>
            </uwc-grid>
          </uwc-box>
        </uwc-stack>
        <div slot="footer">
          <span style="font-size:11px;color:var(--muted)">Tip: Load the Sample from Page Setup to see all tags in action</span>
        </div>
      </uwc-dialog>

      <!-- IMAGE DIALOG -->
      <uwc-dialog id="img-modal" header="Insert Image" width="500px">
        <div class="upload-zone" id="img-upload-zone">
          <input type="file" id="img-file" accept="image/*">
          <div class="upload-ico"><uwc-icon name="folder2-open" size="32px"></uwc-icon></div>
          <p>Click or drag &amp; drop an image<br><span style="font-size:10px;color:var(--muted)">JPG · PNG · GIF · WebP</span></p>
        </div>
        <div id="img-settings-wrap" style="display:none">
          <uwc-stack gap="md" style="padding-top:10px">
            <div class="img-preview-wrap">
              <img id="img-thumb" src="" alt="">
              <div class="img-meta" id="img-meta">—</div>
            </div>
            <uwc-flex align="center" gap="md">
              <label style="font-size:11.5px;color:var(--muted);min-width:80px;flex-shrink:0">Max width</label>
              <uwc-dropdown id="img-maxw" fluid @uwc-change=${() => this.processImg()}></uwc-dropdown>
            </uwc-flex>
            <uwc-flex align="center" gap="md">
              <label style="font-size:11.5px;color:var(--muted);min-width:80px;flex-shrink:0">Quality</label>
              <input type="range" id="img-q" min="30" max="95" value="75" style="flex:1;accent-color:var(--gold)">
              <span id="img-q-val" style="font-size:11px;color:var(--muted);min-width:32px">75%</span>
            </uwc-flex>
            <uwc-inputtext id="img-alt" label="Alt text" float-label="over" placeholder="Image description" fluid></uwc-inputtext>
            <uwc-inputtext id="img-caption" label="Caption" float-label="over" placeholder="Optional figure caption" fluid></uwc-inputtext>
            <uwc-stack gap="xs">
              <label style="font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em">Generated Markdown — copy &amp; paste into editor</label>
              <uwc-textarea id="img-md-out" readonly rows="3" resize="none" fluid></uwc-textarea>
            </uwc-stack>
          </uwc-stack>
        </div>
        <div slot="footer">
          <uwc-button variant="primary" id="img-copy-btn" label="Copy Markdown" icon="clipboard" icon-pos="left"
            @click=${() => this.copyImgMd()} style="display:none"></uwc-button>
          <uwc-button variant="secondary" id="img-recompress-btn" label="Recompress" icon="arrow-repeat" icon-pos="left"
            @click=${() => this.processImg()} style="display:none"></uwc-button>
          <uwc-button variant="secondary" label="Cancel" @click=${() => c.closeModal('img-modal')}></uwc-button>
        </div>
      </uwc-dialog>

      <!-- HEADER IMAGE DIALOG -->
      <uwc-dialog id="header-modal" header="Page Header Image" width="500px">
        <p style="font-size:12px;color:var(--muted);margin-bottom:14px">Upload a brand header image. It will appear at the top of every book page — ideal for company logos or document headers.</p>
        <div class="upload-zone" id="hdr-upload-zone">
          <input type="file" id="hdr-file" accept="image/*">
          <div class="upload-ico"><uwc-icon name="tag-fill" size="32px"></uwc-icon></div>
          <p>Click or drag &amp; drop a header image<br><span style="font-size:10px;color:var(--muted)">Recommended: wide banner, max height 70 px on page</span></p>
        </div>
        <div id="hdr-preview-wrap" style="display:none;margin-top:14px">
          <p style="font-size:11px;color:var(--muted);margin-bottom:6px">Preview (how it appears on pages):</p>
          <div style="border:1px solid var(--border);border-radius:5px;overflow:hidden;max-height:80px">
            <img id="hdr-preview-img" src="" alt="" style="width:100%;max-height:80px;object-fit:cover;display:block">
          </div>
        </div>
        <div slot="footer">
          <uwc-button variant="primary" id="hdr-apply-btn" label="Apply to All Pages" icon="check2" icon-pos="left"
            @click=${() => this.applyHeaderImage()}></uwc-button>
          <uwc-button variant="secondary" id="hdr-remove-btn" label="Remove Header" icon="x" icon-pos="left"
            @click=${() => this.removeHeaderImage()} style="display:none"></uwc-button>
          <uwc-button variant="secondary" label="Cancel" @click=${() => c.closeModal('header-modal')}></uwc-button>
        </div>
      </uwc-dialog>

      <!-- WATERMARK DIALOG -->
      <uwc-dialog id="watermark-modal" header="Watermark Image" width="500px">
        <p style="font-size:12px;color:var(--muted);margin-bottom:14px">Upload a watermark image (e.g. logo or "CONFIDENTIAL" stamp). It will appear faintly in the center of every page.</p>
        <div class="upload-zone" id="wm-upload-zone">
          <input type="file" id="wm-file" accept="image/*">
          <div class="upload-ico"><uwc-icon name="droplet-fill" size="32px"></uwc-icon></div>
          <p>Click or drag &amp; drop a watermark image</p>
        </div>
        <div id="wm-preview-wrap" style="display:none;margin-top:14px">
          <img id="wm-preview-img" src="" alt="" style="max-width:100%;max-height:80px;border-radius:5px;opacity:.4;display:block;margin:0 auto">
        </div>
        <div style="margin-top:14px">
          <label style="display:flex;align-items:center;gap:9px;cursor:pointer;font-size:12px;color:var(--text)">
            <input type="checkbox" id="wm-rotate" style="accent-color:var(--gold)">
            Rotate 45° (diagonal watermark)
          </label>
        </div>
        <uwc-flex align="center" gap="md" style="margin-top:12px">
          <label style="font-size:11.5px;color:var(--muted);min-width:60px;flex-shrink:0">Opacity</label>
          <input type="range" id="wm-opacity" min="5" max="40" value="15" style="flex:1;accent-color:var(--gold)">
          <span id="wm-opacity-val" style="font-size:11px;color:var(--muted);min-width:32px">15%</span>
        </uwc-flex>
        <div slot="footer">
          <uwc-button variant="primary" id="wm-apply-btn" label="Apply Watermark" icon="check2" icon-pos="left"
            @click=${() => this.applyWatermark()}></uwc-button>
          <uwc-button variant="secondary" id="wm-remove-btn" label="Remove Watermark" icon="x" icon-pos="left"
            @click=${() => this.removeWatermark()} style="display:none"></uwc-button>
          <uwc-button variant="secondary" label="Cancel" @click=${() => c.closeModal('watermark-modal')}></uwc-button>
        </div>
      </uwc-dialog>
    `;
  }

  private tagRow(value: string, severity: string, desc: string): TemplateResult {
    return html`
      <uwc-flex align="center" gap="sm" wrap>
        <uwc-tag value=${value} severity=${severity}></uwc-tag>
        <span style="font-size:10.5px;color:var(--muted)">${desc}</span>
      </uwc-flex>`;
  }
}

customElements.define('bc-dialogs', BcDialogs);
