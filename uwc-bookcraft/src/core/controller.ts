// ═══════════════════════════════════════════════════════════════
//  AppController — the single owner of BookCraft application state
//  and behaviour. Lit components render the chrome (all in light
//  DOM, so the global stylesheet + book themes apply) and delegate
//  every action here. DOM lookups use the stable ids from the
//  original BookCraft markup.
// ═══════════════════════════════════════════════════════════════
import type { BookTheme, DocMode, EpubEdition, PaperSize, PreviewMode } from './types.js';
import { THEME_LABELS, PAPERS } from './types.js';
import { SAMPLE, QUESTION_SAMPLE, NOTES_SAMPLE } from './sample.js';
import { DEFAULT_THEME, ensureThemeFonts } from '../styles/themes.js';
import { imageStore } from './images.js';
import {
  configureMarked, renderBody, generateTOC,
  highlightCode, buildSinglePage, renderMermaid, type PageDecor,
} from './markdown.js';
import {
  type ExportContext, buildFullHTML, doPrint, exportEPUB,
  exportMarkdown, downloadAIInstructions, dlBlob, getBookTitle,
} from './export.js';

const UNDO_MAX = 100;

/** uwc-toast severities — each maps to a built-in icon. */
export type ToastSeverity = 'info' | 'success' | 'warn' | 'error';

class AppController {
  // ── State ──────────────────────────────────────────────────
  docMode: DocMode = 'book';
  theme: BookTheme = DEFAULT_THEME;
  isDark = true;
  previewMode: PreviewMode = 'book';
  margin = '3cm';
  fontSize = '11pt';
  paper: PaperSize = 'a4';
  /** EPUB colour edition — dark pages by default; light suits e-ink readers. */
  epubEdition: EpubEdition = 'dark';
  /** Settles when the current preview's fonts and diagrams have rendered (print waits on it). */
  private diagramsReady: Promise<void> = Promise.resolve();
  runHead = true;
  pageNums = true;
  wmDraft = false;

  headerBlob: Blob | null = null;
  headerBlobUrl: string | null = null;
  wmBlob: Blob | null = null;
  wmBlobUrl: string | null = null;
  wmRotate = false;
  wmOpacity = 0.15;

  private readonly undoStack: string[] = [];
  private readonly redoStack: string[] = [];
  private undoTimer: number | null = null;
  private renderTimer: number | null = null;
  private activeToastId: number | null = null;

  // ── Element accessors ──────────────────────────────────────
  private get editor(): HTMLTextAreaElement | null {
    return document.getElementById('editor') as HTMLTextAreaElement | null;
  }
  private get preview(): HTMLElement | null {
    return document.getElementById('preview-scroll');
  }

  // ── Lifecycle ──────────────────────────────────────────────
  init(): void {
    configureMarked();
    const ed = this.editor;
    if (ed) {
      ed.value = SAMPLE;
      ed.addEventListener('input', () => { this.scheduleUndo(); this.scheduleRender(); });
      ed.addEventListener('keydown', (e) => this.onEditorKeydown(e));
    }
    this.pushUndo(SAMPLE);
    this.updateUndoRedoBtns();
    this.applyModeToChrome();
    this.watchPreviewWidth();
    this.render();
    ed?.focus({ preventScroll: true });
    // The shared <tools-frame> owns the persisted light/dark scheme; mirror it.
    this.isDark = document.documentElement.dataset.uwcColorScheme !== 'light';
    window.isDark = this.isDark;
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
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'b') { e.preventDefault(); this.ins('bold'); }
      if (e.key === 'i') { e.preventDefault(); this.ins('italic'); }
      if (e.key === 'z') { e.preventDefault(); if (e.shiftKey) this.doRedo(); else this.doUndo(); }
      if (e.key === 'y') { e.preventDefault(); this.doRedo(); }
      if (e.key === 's') { e.preventDefault(); exportMarkdown(ed.value); this.setStatus('Markdown saved'); }
    }
  }

  // ── Rendering ──────────────────────────────────────────────
  private decor(): PageDecor {
    return {
      headerUrl: this.headerBlobUrl,
      wmUrl: this.wmBlobUrl,
      wmRotate: this.wmRotate,
      wmOpacity: this.wmOpacity,
      paper: this.paper,
      runHead: this.runHead ? this.docTitle() : null,
      pageNums: this.pageNums,
      wmDraft: this.wmDraft,
    };
  }

  /** Book title = first H1 / cover heading, used by the header, running head and exports. */
  docTitle(): string {
    const md = this.editor?.value ?? '';
    const cover = md.match(/^:::\s*cover\s*\n(?:#+\s*)?([^\n]+)/m);
    const h1 = md.match(/^#\s+(.+)$/m);
    return (cover?.[1] ?? h1?.[1] ?? 'Untitled book').trim();
  }

  async render(): Promise<void> {
    const ed = this.editor;
    const prev = this.preview;
    if (!ed || !prev) return;

    const raw = ed.value;
    const words = raw.trim() ? raw.trim().split(/\s+/).length : 0;
    const wc = document.getElementById('wc');
    if (wc) wc.textContent = `${words.toLocaleString()} words · ${raw.length} chars`;

    const resolved = await imageStore.resolveRefs(raw);
    const body = renderBody(resolved, this.docMode);

    // The preview is one continuous sheet with dashed "Page Break" markers; paper size,
    // running header and folios apply to print / PDF and the HTML export.
    prev.innerHTML = buildSinglePage(body, this.theme, this.margin, this.fontSize, this.decor(), this.docMode);
    this.fitPreview();

    highlightCode(prev);
    const pages = this.docMode === 'book' ? prev.querySelectorAll('.page-break-visual').length + 1 : 1;
    this.updateStats(words, pages);

    this.diagramsReady = Promise.all([ensureThemeFonts(this.theme), renderMermaid(prev, this.theme)]).then(() => undefined);
    if (this.docMode === 'book') setTimeout(() => generateTOC(prev), 50);
    if (this.previewMode === 'plain') this.applyPreviewModeStyles();
  }

  /** Pages render at true paper width; zoom them down to fit the preview column. */
  private fitPreview(): void {
    const prev = this.preview;
    if (!prev) return;
    const cs = getComputedStyle(prev);
    const avail = prev.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const pw = parseFloat(PAPERS[this.paper].width);
    if (avail > 0 && pw > 0) prev.style.setProperty('--pz', String(Math.min(1, avail / pw)));
  }

  private watchPreviewWidth(): void {
    const prev = this.preview;
    if (!prev || typeof ResizeObserver === 'undefined') return;
    let raf = 0;
    new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => this.fitPreview()); }).observe(prev);
  }

  /** Status-bar counters, the preview badge and the header breadcrumb. */
  private updateStats(words: number, pages: number): void {
    const set = (id: string, v: string) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('sb-words', `${words.toLocaleString()} words`);
    set('sb-pages', `${pages} page${pages === 1 ? '' : 's'}`);
    set('sb-read', `≈ ${Math.max(1, Math.ceil(words / 200))} min read`);
    const pv = document.getElementById('pv-info') as (HTMLElement & { value?: string }) | null;
    if (pv) pv.value = `${PAPERS[this.paper].short} · ${pages} page${pages === 1 ? '' : 's'}`;
    const crumbs = document.getElementById('crumbs') as (HTMLElement & { model?: unknown }) | null;
    const title = this.docTitle();
    if (crumbs && crumbs.dataset.title !== title) {
      crumbs.dataset.title = title;
      crumbs.model = [{ label: 'BookCraft' }, { label: title }];
      const frame = document.querySelector('tools-frame') as (HTMLElement & { heading?: string }) | null;
      if (frame) frame.heading = title;
    }
    (document.querySelector('bc-app') as (HTMLElement & { setOutline?: (h: Array<{ level: number; text: string; line: number }>) => void }) | null)
      ?.setOutline?.(this.headings());
  }

  /** Markdown headings (outside code fences) with their line numbers. */
  headings(): Array<{ level: number; text: string; line: number }> {
    const out: Array<{ level: number; text: string; line: number }> = [];
    let fence = false;
    (this.editor?.value ?? '').split('\n').forEach((ln, i) => {
      if (/^\s*(```|~~~)/.test(ln)) { fence = !fence; return; }
      const m = !fence && ln.match(/^(#{1,4})\s+(.+?)\s*#*$/);
      if (m) out.push({ level: m[1]!.length, text: m[2]!, line: i });
    });
    return out;
  }

  /** Put the caret on a source line and scroll the editor to it. */
  gotoLine(line: number): void {
    const ed = this.editor;
    if (!ed) return;
    const lines = ed.value.split('\n');
    const off = lines.slice(0, line).reduce((n, l) => n + l.length + 1, 0);
    this.switchMobileTab('editor');
    ed.focus();
    ed.setSelectionRange(off, off + (lines[line]?.length ?? 0));
    const lh = parseFloat(getComputedStyle(ed).lineHeight) || 24;
    ed.scrollTop = Math.max(0, line * lh - ed.clientHeight / 3);
  }

  /** Full-screen preview ("Present"). */
  present(): void {
    const el = document.getElementById('preview-panel');
    if (!el?.requestFullscreen) { this.showToast('Full-screen is not available in this browser', 'warn'); return; }
    void el.requestFullscreen().catch(() => this.showToast('Could not enter full-screen', 'warn'));
  }

  /** Focus a tab of the right-hand inspector (Page · Theme · Export). */
  showInspector(tab: 'page' | 'theme' | 'export'): void {
    const insp = document.getElementById('inspector') as (HTMLElement & { tab?: string }) | null;
    if (insp) insp.tab = tab;
    this.switchMobileTab('settings');
  }

  // ── Document mode (book / question / notes) ────────────────
  setDocMode(mode: DocMode): void {
    if (mode === this.docMode) return;
    const ed = this.editor;
    // Swap in the mode's sample only when the editor still holds a known
    // sample (or is empty) — never clobber the user's own content.
    if (ed && isKnownSample(ed.value)) {
      this.pushUndo(ed.value);
      ed.value = sampleFor(mode);
    }
    this.docMode = mode;
    this.applyModeToChrome();
    void this.render();
    this.setStatus('Mode → ' + mode.charAt(0).toUpperCase() + mode.slice(1));
  }

  private applyModeToChrome(): void {
    document.body.dataset.docMode = this.docMode;
    const setVal = (sel: string) => {
      const el = document.querySelector(sel) as (HTMLElement & { value?: string }) | null;
      if (el) el.value = this.docMode;
    };
    setVal('#doc-mode-select');
    setVal('#m-doc-mode');
    // Refresh the mode-aware toolbar menus, if the toolbar is present.
    (document.querySelector('bc-toolbar') as (HTMLElement & { applyMode?: (m: DocMode) => void }) | null)
      ?.applyMode?.(this.docMode);
  }

  scheduleRender(): void {
    if (this.renderTimer) clearTimeout(this.renderTimer);
    this.renderTimer = window.setTimeout(() => void this.render(), 100);
  }

  // ── Undo / redo ────────────────────────────────────────────
  pushUndo(val: string): void {
    if (val === (this.undoStack[this.undoStack.length - 1] || '')) return;
    this.undoStack.push(val);
    if (this.undoStack.length > UNDO_MAX) this.undoStack.shift();
    this.redoStack.length = 0;
    this.updateUndoRedoBtns();
  }

  private scheduleUndo(): void {
    if (this.undoTimer) clearTimeout(this.undoTimer);
    this.undoTimer = window.setTimeout(() => this.pushUndo(this.editor?.value ?? ''), 400);
  }

  doUndo(): void {
    if (this.undoStack.length < 2) return;
    this.redoStack.push(this.undoStack.pop()!);
    const prev = this.undoStack[this.undoStack.length - 1] || '';
    if (this.editor) this.editor.value = prev;
    this.scheduleRender();
    this.updateUndoRedoBtns();
    this.setStatus('Undo');
  }

  doRedo(): void {
    if (!this.redoStack.length) return;
    const next = this.redoStack.pop()!;
    this.undoStack.push(next);
    if (this.editor) this.editor.value = next;
    this.scheduleRender();
    this.updateUndoRedoBtns();
    this.setStatus('Redo');
  }

  private updateUndoRedoBtns(): void {
    const dim = (id: string, disabled: boolean) => {
      const el = document.getElementById(id) as (HTMLElement & { disabled?: boolean }) | null;
      if (!el) return;
      el.style.opacity = disabled ? '.35' : '1';
      el.disabled = disabled;
    };
    const noUndo = this.undoStack.length < 2;
    const noRedo = !this.redoStack.length;
    dim('undo-btn', noUndo);
    dim('redo-btn', noRedo);
  }

  // ── Snippet insertion ──────────────────────────────────────
  ins(action: string): void {
    const s = SNIPPETS[action];
    const ed = this.editor;
    if (!s || !ed) return;
    const [before, after, placeholder] = s;
    const start = ed.selectionStart;
    const end = ed.selectionEnd;
    const sel = ed.value.substring(start, end);
    const text = before + (sel || placeholder) + after;
    this.pushUndo(ed.value);
    ed.setRangeText(text, start, end, 'end');
    if (!sel && placeholder) {
      ed.setSelectionRange(start + before.length, start + before.length + placeholder.length);
    }
    ed.focus();
    this.scheduleRender();
  }

  // ── Theme / preview / page settings ────────────────────────
  setTheme(t: BookTheme): void {
    this.theme = t;
    const insp = document.getElementById('inspector') as (HTMLElement & { theme?: string }) | null;
    if (insp) insp.theme = t;
    void this.render();
    this.setStatus('Theme → ' + THEME_LABELS[t]);
  }

  setPreviewMode(mode: PreviewMode): void {
    this.previewMode = mode;
    const sel = document.getElementById('preview-mode') as (HTMLElement & { value?: string }) | null;
    if (sel && sel.value !== mode) sel.value = mode;
    this.applyPreviewModeStyles();
  }

  private applyPreviewModeStyles(): void {
    const prev = this.preview;
    if (!prev) return;
    if (this.previewMode === 'plain') {
      prev.querySelectorAll<HTMLElement>('.book-page').forEach((p) => {
        p.style.boxShadow = 'none'; p.style.marginBottom = '0';
      });
      prev.style.background = '#fff';
    } else {
      prev.querySelectorAll<HTMLElement>('.book-page').forEach((p) => {
        p.style.boxShadow = ''; p.style.marginBottom = '';
      });
      prev.style.background = '';
    }
  }

  setMargin(v: string): void {
    this.margin = v;
    this.syncPageSettings();
    this.scheduleRender();
  }

  setFontSize(v: string): void {
    this.fontSize = v;
    this.syncPageSettings();
    this.scheduleRender();
  }

  setPaper(v: PaperSize): void { this.paper = v; this.syncPageSettings(); this.scheduleRender(); }
  setEpubEdition(v: EpubEdition): void { this.epubEdition = v; }
  setRunHead(on: boolean): void { this.runHead = on; this.scheduleRender(); }
  setPageNums(on: boolean): void { this.pageNums = on; this.scheduleRender(); }
  setDraftMark(on: boolean): void { this.wmDraft = on; this.scheduleRender(); }

  private syncPageSettings(): void {
    const ctrl = document.getElementById('inspector') as
      (HTMLElement & { margin?: string; fontSize?: string; paper?: string }) | null;
    if (ctrl) { ctrl.margin = this.margin; ctrl.fontSize = this.fontSize; ctrl.paper = this.paper; }
  }

  // ── Header / watermark ─────────────────────────────────────
  setHeader(blob: Blob, url: string): void {
    this.headerBlob = blob;
    this.headerBlobUrl = url;
    void this.render();
  }
  removeHeader(): void {
    this.headerBlob = null;
    this.headerBlobUrl = null;
    void this.render();
  }
  setWatermark(blob: Blob, url: string, rotate: boolean, opacity: number): void {
    this.wmBlob = blob;
    this.wmBlobUrl = url;
    this.wmRotate = rotate;
    this.wmOpacity = opacity;
    void this.render();
  }
  removeWatermark(): void {
    this.wmBlob = null;
    this.wmBlobUrl = null;
    void this.render();
  }

  // ── Dark mode (owned by <tools-frame>) ─────────────────────
  setDark(dark: boolean): void {
    this.isDark = dark;
    window.isDark = dark;
    (document.querySelector('tools-frame') as (HTMLElement & { applyScheme?: (d: boolean) => void }) | null)?.applyScheme?.(dark);
    // Book pages stay white in either scheme; nothing to re-render.
  }
  toggleDark(): void { this.setDark(!this.isDark); }

  // ── Document actions ───────────────────────────────────────
  loadSample(): void {
    const ed = this.editor;
    if (!ed) return;
    this.pushUndo(ed.value);
    ed.value = sampleFor(this.docMode);
    void this.render();
    this.setStatus('Sample content loaded');
  }

  clearEditor(): void {
    const ed = this.editor;
    if (!ed) return;
    if (ed.value.trim() && !confirm('Clear all content? This cannot be undone.')) return;
    this.pushUndo(ed.value);
    ed.value = '';
    void this.render();
    this.setStatus('Editor cleared');
  }

  // ── Modals ─────────────────────────────────────────────────
  openModal(id: string): void {
    (document.getElementById(id) as (HTMLElement & { show?: () => void }) | null)?.show?.();
  }
  closeModal(id: string): void {
    (document.getElementById(id) as (HTMLElement & { hide?: () => void }) | null)?.hide?.();
  }
  showPrintTip(): void { this.openModal('printTipOverlay'); }

  // ── Export ─────────────────────────────────────────────────
  private ctx(): ExportContext {
    return {
      md: this.editor?.value ?? '',
      title: this.docTitle(),
      mode: this.docMode,
      theme: this.theme,
      margin: this.margin,
      fontSize: this.fontSize,
      headerBlob: this.headerBlob,
      wmBlob: this.wmBlob,
      wmRotate: this.wmRotate,
      wmOpacity: this.wmOpacity,
      paper: this.paper,
      runHead: this.runHead ? this.docTitle() : null,
      pageNums: this.pageNums,
      wmDraft: this.wmDraft,
      epubEdition: this.epubEdition,
    };
  }

  doPrint(): void {
    void doPrint({
      margin: this.margin, fontSize: this.fontSize, paper: this.paper,
      runHead: this.runHead ? this.docTitle() : null, pageNums: this.pageNums,
      theme: this.theme, mode: this.docMode,
    }, this.diagramsReady);
  }
  downloadAIInstructions(): void {
    downloadAIInstructions();
    this.closeModal('ai-guide-modal');
    this.setStatus('AI instruction file downloaded');
    this.showToast('Instruction file downloaded — upload it to any AI to get started!', 'success');
  }

  async exportAs(type: 'md' | 'html' | 'pdf' | 'epub'): Promise<void> {
    const md = this.editor?.value ?? '';
    if (type === 'md') { exportMarkdown(md); this.setStatus('Markdown saved'); return; }
    if (type === 'pdf') { this.showPrintTip(); return; }

    if (type === 'html') {
      this.showToast('Generating HTML…', 'info', true);
      const html = await buildFullHTML(this.ctx());
      dlBlob(new Blob([html], { type: 'text/html' }), getBookTitle(md) + '.html');
      this.hideToast();
      this.setStatus('HTML exported');
      return;
    }

    if (type === 'epub') {
      this.showToast(`Building ${this.epubEdition} EPUB…`, 'info', true);
      try {
        const { blob, filename } = await exportEPUB(this.ctx());
        dlBlob(blob, filename);
        this.hideToast();
        this.setStatus('EPUB exported');
        this.showToast('EPUB saved', 'success');
      } catch (err) {
        this.hideToast();
        const msg = err instanceof Error ? err.message : String(err);
        console.error('[exportEPUB]', err);
        this.setStatus('EPUB error: ' + msg, true);
        this.showToast('EPUB failed: ' + msg, 'error');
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
    setTimeout(() => { el.classList.remove('ok', 'err'); if (el.textContent === msg) el.textContent = ''; }, 2500);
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

  // ── Phones: one pane at a time (≤768px; ignored on desktop) ─
  /** Show the Write or Preview pane; 'settings' opens the Design sheet over the live preview. */
  switchMobileTab(tab: 'editor' | 'preview' | 'settings'): void {
    const app = document.querySelector('bc-app') as (HTMLElement & { view?: string }) | null;
    if (tab === 'settings') {
      if (!matchMedia('(max-width: 768px)').matches) return;
      this.switchMobileTab('preview');
      (document.getElementById('design-sheet') as (HTMLElement & { show?: () => void }) | null)?.show?.();
      return;
    }
    app?.classList.toggle('mv-editor', tab === 'editor');
    app?.classList.toggle('mv-preview', tab === 'preview');
    if (app) app.view = tab;
    if (tab === 'preview') requestAnimationFrame(() => this.fitPreview());
  }
}

/** The bundled sample document for a given doc mode. */
function sampleFor(mode: DocMode): string {
  return mode === 'question' ? QUESTION_SAMPLE : mode === 'notes' ? NOTES_SAMPLE : SAMPLE;
}

/** True if the editor still holds a bundled sample (or is empty) — safe to swap. */
function isKnownSample(value: string): boolean {
  const v = value.trim();
  return v === '' || v === SAMPLE.trim() || v === QUESTION_SAMPLE.trim() || v === NOTES_SAMPLE.trim();
}

/** [before, after, placeholder] snippet table for the formatting toolbar. */
const SNIPPETS: Record<string, [string, string, string]> = {
  bold:      ['**', '**', 'bold text'],
  italic:    ['*', '*', 'italic text'],
  strike:    ['~~', '~~', 'strikethrough'],
  code:      ['`', '`', 'code'],
  highlight: ['==', '==', 'highlight'],
  kbd:       ['[[kbd: ', ']]', 'Ctrl+S'],
  h1:        ['# ', '', 'Chapter Title'],
  h2:        ['## ', '', 'Section Heading'],
  h3:        ['### ', '', 'Subsection'],
  h4:        ['#### ', '', 'Minor heading'],
  ul:        ['\n- ', '', 'List item'],
  ol:        ['\n1. ', '', 'List item'],
  quote:     ['\n> ', '', 'Your blockquote here'],
  hr:        ['\n\n---\n\n', '', ''],
  table:     ['\n| Column 1 | Column 2 | Column 3 |\n|----------|----------|----------|\n| Cell     | Cell     | Cell     |\n| Cell     | Cell     | Cell     |\n', '', ''],
  codeblock: ['```java\n', '```\n', '// Your code here'],
  info:      [':::info\n', ':::\n', '**Info:** Your information here.'],
  warning:   [':::warning\n', ':::\n', '**Warning:** Be careful about this.'],
  danger:    [':::danger\n', ':::\n', '**Danger:** Critical warning.'],
  tip:       [':::tip\n', ':::\n', '**Tip:** A helpful tip for the reader.'],
  note:      [':::note\n', ':::\n', '**Note:** Something worth noting.'],
  sidebar:   [':::sidebar\n', ':::\n', 'Sidebar note here.'],
  cover:     [':::cover\n', '\n:::\n', 'Book Title\nBook Subtitle\nAuthor: Your Name'],
  toc:       [':::toc:::\n', '', ''],
  chapter:   [':::chapter{1}\n', ':::\n', 'Chapter Title Here'],
  pagebreak: [':::pagebreak:::\n', '', ''],
  twocol:    [':::two-col\n', ':::\n', 'First column text here.\n\nSecond column text here.'],
  figure:    [':::figure{Figure 1.1: Caption text}\n', ':::\n', '![Alt text](image-url)'],

  // Diagrams (all modes)
  mermaid:   ['```mermaid\n', '\n```\n', 'flowchart TD\n  A[Start] --> B{Decision}\n  B -->|Yes| C[Do it]\n  B -->|No| D[Skip]'],

  // Question-paper constructs
  paper:     [':::paper\n', '\n:::\n', 'title: Mathematics\nsubtitle: Class 5 — Unit Test 1\ntime: 1 hour\nmarks: 50'],
  result:    [':::result:::\n', '', ''],
  section:   [':::section{', '}:::\n', 'Section A — Answer all questions (5 × 1 = 5)'],
  answer:    [':::answer{3}:::\n', '', ''],
  blank:     ['[[blank]]', '', ''],
  match:     [':::match\n', ':::\n', 'Dog | Barks\nCat | Meows\nCow | Moos'],
  sum:       [':::sum{+}\n', ':::\n', '234\n567'],
  sums:      [':::sums{+}\n', ':::\n', '346\n275\n\n418\n209\n\n532\n167'],
  pyramid:   [':::pyramid\n', ':::\n', '9\n5 _\n_ 2 _'],
  shapes:    [':::shapes\n', ':::\n', 'triangle\nsquare\nrectangle\ncircle'],
  mcq:       [':::mcq\n', ':::\n', 'What is 2 + 2?\n- 3\n- 4\n- 5'],
};

export const controller = new AppController();
