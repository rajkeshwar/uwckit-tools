// ═══════════════════════════════════════════════════════════════
//  AppController — the single owner of ResumeForge application state
//  and behaviour. Lit components render the chrome (all in light DOM,
//  so the global stylesheet + resume templates apply) and delegate
//  every action here. DOM lookups use stable ids from the markup.
// ═══════════════════════════════════════════════════════════════
import type { TemplateKey, DocMode, BiodataTemplateKey } from './types.js';
import { TEMPLATE_NAMES, BIODATA_TEMPLATE_NAMES } from './types.js';
import { SAMPLE, BIODATA_SAMPLE } from './sample.js';
import { configureMarked, parseResume } from './markdown.js';
import { renderTemplate } from './templates.js';
import { renderBiodata } from './biodata.js';
import { doPrint, buildDocxBlob, dlBlob, getResumeTitle } from './export.js';

/** Minimal view of <rf-header>'s imperative API. */
interface HeaderEl extends HTMLElement {
  refresh?: () => void;
  syncMode?: (m: DocMode) => void;
}
function header(): HeaderEl | null {
  return document.querySelector('rf-header') as HeaderEl | null;
}

/** uwc-toast severities — each maps to a built-in icon. */
export type ToastSeverity = 'info' | 'success' | 'warn' | 'error';

class AppController {
  // ── State ──────────────────────────────────────────────────
  docMode: DocMode = 'resume';
  currentTpl: TemplateKey = 'classic';
  currentBio: BiodataTemplateKey = 'blossom';
  photoUrl: string | null = null;
  photoVisible = true;
  isDark = true;

  /** Bio Data mode content, mirrored from the uwc-editor's uwc-change. */
  bioHtml = BIODATA_SAMPLE;
  private bioText = '';

  private renderTimer: number | null = null;
  private activeToastId: number | null = null;

  // ── Element accessors ──────────────────────────────────────
  private get editor(): HTMLTextAreaElement | null {
    return document.getElementById('editor') as HTMLTextAreaElement | null;
  }
  private get resumePage(): HTMLElement | null {
    return document.getElementById('resume-page');
  }
  private get bioEditor():
    (HTMLElement & { setHTML?: (h: string) => void; clear?: () => void; value?: string }) | null {
    return document.getElementById('bio-editor') as
      (HTMLElement & { setHTML?: (h: string) => void; clear?: () => void }) | null;
  }

  // ── Lifecycle ──────────────────────────────────────────────
  init(): void {
    configureMarked();
    // The shared <tools-frame> owns the persisted light/dark scheme; mirror it.
    this.isDark = document.documentElement.dataset.uwcColorScheme !== 'light';
    const ed = this.editor;
    if (ed) {
      const saved = this.loadDraft();
      ed.value = saved?.md ?? SAMPLE;
      if (saved?.tpl && saved.tpl in TEMPLATE_NAMES) this.currentTpl = saved.tpl as TemplateKey;
      ed.addEventListener('input', () => this.scheduleRender());
      ed.addEventListener('keydown', (e) => this.onEditorKeydown(e));
    }
    this.applyModeChrome();
    this.render();
    ed?.focus({ preventScroll: true });
  }

  // ── Autosave (localStorage) ────────────────────────────────
  private static readonly DRAFT_KEY = 'resumeforge-draft';
  private loadDraft(): { md?: string; tpl?: string } | null {
    try { return JSON.parse(localStorage.getItem(AppController.DRAFT_KEY) ?? 'null'); } catch { return null; }
  }
  private saveDraft(): void {
    try { localStorage.setItem(AppController.DRAFT_KEY, JSON.stringify({ md: this.editor?.value ?? '', tpl: this.currentTpl })); } catch { /* storage full / blocked */ }
  }

  private onEditorKeydown(e: KeyboardEvent): void {
    const ed = this.editor;
    if (!ed) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = ed.selectionStart;
      ed.setRangeText('  ', s, s, 'end');
      this.scheduleRender();
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      void this.exportAs('md');
    }
  }

  // ── Rendering ──────────────────────────────────────────────
  render(): void {
    const page = this.resumePage;
    if (!page) return;

    if (this.docMode === 'biodata') {
      page.innerHTML = renderBiodata(this.bioHtml, this.currentBio, this.shownPhoto);
      this.updateStats(this.bioText);
    } else {
      const md = this.editor?.value ?? '';
      page.innerHTML = renderTemplate(this.currentTpl, parseResume(md), this.shownPhoto);
      this.updateStats(md);
      this.saveDraft();
      const name = md.match(/^#\s+(.+)$/m)?.[1]?.trim();
      const dn = document.getElementById('doc-name');
      if (dn) dn.textContent = name ? `${name} — Résumé` : 'Untitled résumé';
      const frame = document.querySelector('tools-frame') as (HTMLElement & { heading?: string }) | null;
      if (frame) frame.heading = name || 'Untitled résumé';
    }
    this.estimatePages();
    this.syncInspector();
  }

  editorValue(): string { return this.editor?.value ?? ''; }

  private get shownPhoto(): string | null { return this.photoVisible ? this.photoUrl : null; }

  setPhotoVisible(v: boolean): void { this.photoVisible = v; this.render(); }

  /** Refresh the right-hand inspector (ATS report, template highlight, photo state). */
  private syncInspector(): void {
    const insp = document.getElementById('inspector') as (HTMLElement & { ats: unknown; requestUpdate(): void }) | null;
    if (!insp) return;
    insp.ats = this.docMode === 'resume' ? this.computeAts(this.editor?.value ?? '') : null;
    insp.requestUpdate();
  }

  /** Lightweight ATS heuristics over the Markdown source. */
  private computeAts(md: string): { score: number; checks: { ok: boolean; text: string }[] } {
    const headings = (md.match(/^##\s*(summary|profile|objective|experience|work experience|education|skills|projects|certifications)\b/gim) ?? []).length;
    const bullets = md.split('\n').filter((l) => /^\s*[-*]\s/.test(l));
    const measurable = bullets.filter((l) => /\d/.test(l)).length;
    const twoCol = this.currentTpl === 'fancy2';
    const pages = Number(document.getElementById('pgcount')?.textContent?.match(/[\d.]+/)?.[0] ?? 1);
    const checks = [
      { ok: headings >= 3, text: headings >= 3 ? 'Standard section headings' : 'Use standard headings (Summary, Experience, Skills…)' },
      { ok: /[\w.+-]+@[\w-]+\.[\w.]+/.test(md), text: /[\w.+-]+@[\w-]+\.[\w.]+/.test(md) ? 'Contact email present' : 'Add a contact email near the top' },
      { ok: !twoCol, text: twoCol ? 'Dark Sidebar is two-column — prefer a single column' : 'Single-column, selectable text' },
      { ok: bullets.length === 0 || measurable >= Math.ceil(bullets.length / 2), text: bullets.length === 0 || measurable >= Math.ceil(bullets.length / 2) ? 'Bullets include measurable results' : 'Add measurable results (numbers, %) to your bullets' },
      { ok: pages <= 2, text: pages <= 2 ? 'Length within 2 pages' : 'Trim to 2 pages or fewer' },
    ];
    const score = Math.round(checks.reduce((a, k) => a + (k.ok ? 20 : 8), 0));
    return { score, checks };
  }

  scheduleRender(): void {
    if (this.renderTimer) clearTimeout(this.renderTimer);
    this.renderTimer = window.setTimeout(() => this.render(), 120);
  }

  private updateStats(content: string): void {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const wc = document.getElementById('wcount');
    if (wc) wc.textContent = `${words} words`;
  }

  private estimatePages(): void {
    const page = this.resumePage;
    if (!page) return;
    const pxPerPage = 1122; // 297mm at ~96dpi
    const pages = Math.max(1, Math.round((page.scrollHeight / pxPerPage) * 10) / 10);
    const el = document.getElementById('pgcount');
    if (el) el.textContent = pages <= 1 ? '1 page' : `${pages.toFixed(1)} pages`;
  }

  // ── Document mode (resume / biodata) ───────────────────────
  setDocMode(mode: DocMode): void {
    if (mode === this.docMode) return;
    this.docMode = mode;
    this.applyModeChrome();
    this.render();
    header()?.refresh?.();
    this.setStatus(mode === 'biodata' ? 'Mode → Bio Data' : 'Mode → Resume');
  }

  /** Toggle which editor is visible + relabel the panel for the mode. */
  private applyModeChrome(): void {
    const isBio = this.docMode === 'biodata';
    const ed = document.getElementById('editor');
    const bio = document.getElementById('bio-editor');
    if (ed) ed.style.display = isBio ? 'none' : '';
    if (bio) (bio as HTMLElement).style.display = isBio ? '' : 'none';
    const label = document.getElementById('editor-mode-label');
    if (label) label.textContent = isBio ? 'Bio-Data Editor' : 'Markdown Editor';
    const badge = document.getElementById('editor-mode-badge');
    if (badge) badge.textContent = isBio ? 'Rich Text' : 'Markdown';
    this.syncTemplateName();
    header()?.syncMode?.(this.docMode);
  }

  // ── Template selection ─────────────────────────────────────
  setTemplate(tpl: TemplateKey): void {
    if (tpl === this.currentTpl && this.docMode === 'resume') return;
    this.currentTpl = tpl;
    this.syncTemplateName();
    this.render();
    this.setStatus(`Template → ${TEMPLATE_NAMES[tpl]}`);
    header()?.refresh?.();
  }

  setBiodataTemplate(tpl: BiodataTemplateKey): void {
    if (tpl === this.currentBio && this.docMode === 'biodata') return;
    this.currentBio = tpl;
    this.syncTemplateName();
    this.render();
    this.setStatus(`Template → ${BIODATA_TEMPLATE_NAMES[tpl]}`);
    header()?.refresh?.();
  }

  /** The display name of the active template for the current mode. */
  activeTemplateName(): string {
    return this.docMode === 'biodata'
      ? BIODATA_TEMPLATE_NAMES[this.currentBio]
      : TEMPLATE_NAMES[this.currentTpl];
  }

  private syncTemplateName(): void {
    const el = document.getElementById('tplname') as (HTMLElement & { value?: string }) | null;
    if (el) el.value = `A4 · ${this.activeTemplateName()}`;
  }

  // ── Bio Data editor content ────────────────────────────────
  setBioHtml(html: string, text: string): void {
    this.bioHtml = html;
    this.bioText = text;
    this.scheduleRender();
  }

  // ── Photo ──────────────────────────────────────────────────
  /** Open the hidden file input owned by <rf-app>. */
  private photoPicking = false;
  pickPhoto(): void {
    // The menubar can emit a leaf activation twice (pointer + click); guard so
    // the native file dialog only opens once per real interaction.
    if (this.photoPicking) return;
    this.photoPicking = true;
    (document.getElementById('photo-input') as HTMLInputElement | null)?.click();
    setTimeout(() => { this.photoPicking = false; }, 400);
  }

  setPhotoFile(file: File): void {
    const reader = new FileReader();
    reader.onload = (ev) => {
      this.photoUrl = ev.target?.result as string;
      this.photoVisible = true;
      this.render();
      this.setStatus('Photo added');
      this.showToast('Photo added to resume', 'success');
    };
    reader.readAsDataURL(file);
  }

  removePhoto(): void {
    this.photoUrl = null;
    this.render();
    this.setStatus('Photo removed');
  }

  // ── Light / dark workspace theme (owned by <tools-frame>) ───
  setDark(dark: boolean): void {
    this.isDark = dark;
    (document.querySelector('tools-frame') as (HTMLElement & { applyScheme?: (d: boolean) => void }) | null)?.applyScheme?.(dark);
  }

  toggleDark(): void {
    this.setDark(!this.isDark);
    this.setStatus(this.isDark ? 'Dark mode' : 'Light mode');
  }

  // ── Document actions ───────────────────────────────────────
  loadSample(): void {
    if (this.docMode === 'biodata') {
      this.bioHtml = BIODATA_SAMPLE;
      this.bioText = '';
      this.bioEditor?.setHTML?.(BIODATA_SAMPLE);
      this.render();
      this.setStatus('Sample biodata loaded');
      return;
    }
    const ed = this.editor;
    if (!ed) return;
    ed.value = SAMPLE;
    this.render();
    this.setStatus('Sample resume loaded');
  }

  clearEditor(): void {
    if (this.docMode === 'biodata') {
      if (this.bioHtml.trim() && !confirm('Clear all content? This cannot be undone.')) return;
      this.bioHtml = '';
      this.bioText = '';
      this.bioEditor?.clear?.();
      this.render();
      this.setStatus('Editor cleared');
      return;
    }
    const ed = this.editor;
    if (!ed) return;
    if (ed.value.trim() && !confirm('Clear all content? This cannot be undone.')) return;
    ed.value = '';
    this.render();
    this.setStatus('Editor cleared');
  }

  // ── Modals ─────────────────────────────────────────────────
  openModal(id: string): void {
    (document.getElementById(id) as (HTMLElement & { show?: () => void }) | null)?.show?.();
  }
  closeModal(id: string): void {
    (document.getElementById(id) as (HTMLElement & { hide?: () => void }) | null)?.hide?.();
  }
  showPrintTip(): void { this.openModal('print-tip-modal'); }

  // ── Export ─────────────────────────────────────────────────
  doPrint(): void {
    const page = this.resumePage;
    if (!page) return;
    // Biodata designs are full-bleed colored pages → no page margin.
    doPrint(page.outerHTML, this.docMode === 'biodata');
  }

  async exportAs(type: 'md' | 'pdf' | 'docx'): Promise<void> {
    if (type === 'pdf') { this.showPrintTip(); return; }

    const title = this.docMode === 'biodata'
      ? 'biodata'
      : getResumeTitle(this.editor?.value ?? '');

    if (type === 'md') {
      // Resume → Markdown source; Bio Data → the editor's HTML.
      if (this.docMode === 'biodata') {
        dlBlob(new Blob([this.bioHtml], { type: 'text/html' }), `${title}.html`);
        this.setStatus('HTML saved');
        return;
      }
      dlBlob(new Blob([this.editor?.value ?? ''], { type: 'text/markdown' }), `${title}.md`);
      this.setStatus('Markdown saved');
      return;
    }

    if (type === 'docx') {
      const page = this.resumePage;
      if (!page) return;
      this.showToast('Generating DOCX…', 'info', true);
      // Defer so the toast paints before the (synchronous) serialization.
      await new Promise((r) => setTimeout(r, 60));
      try {
        const blob = buildDocxBlob(page.innerHTML);
        dlBlob(blob, `${title}.doc`);
        this.hideToast();
        this.setStatus('DOCX exported');
        this.showToast('DOCX saved', 'success');
      } catch (err) {
        this.hideToast();
        const msg = err instanceof Error ? err.message : String(err);
        this.setStatus('DOCX error: ' + msg, true);
        this.showToast('DOCX failed: ' + msg, 'error');
      }
    }
  }

  // ── Status bar + toast ─────────────────────────────────────
  setStatus(msg: string, isErr = false): void {
    const el = document.getElementById('status-msg');
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('ok', !isErr);
    el.classList.toggle('err', isErr);
    setTimeout(() => el.classList.remove('ok', 'err'), 2500);
  }

  /**
   * Show a toast. The icon comes from uwc-toast's severity — never pass an
   * emoji/icon in the summary text. Use sticky=true for an open-ended
   * "loading…" toast that hideToast() will later clear.
   */
  showToast(summary: string, severity: ToastSeverity = 'success', sticky = false): void {
    const t = document.getElementById('app-toast') as
      (HTMLElement & { add?: (m: unknown) => void; removeMessage?: (id: number) => void }) | null;
    if (!t) return;
    if (this.activeToastId !== null) { try { t.removeMessage?.(this.activeToastId); } catch { /* noop */ } }
    this.activeToastId = Date.now();
    t.add?.({
      id: this.activeToastId,
      severity,
      summary,
      life: sticky ? 0 : 3000,
      sticky,
    });
  }

  hideToast(): void {
    const t = document.getElementById('app-toast') as
      (HTMLElement & { removeMessage?: (id: number) => void; clear?: () => void }) | null;
    if (!t) return;
    if (this.activeToastId !== null) {
      try { t.removeMessage?.(this.activeToastId); } catch { t.clear?.(); }
      this.activeToastId = null;
    }
  }
}

export const controller = new AppController();
