// ═══════════════════════════════════════════════════════════════
//  AppController — the single owner of BookCraft application state
//  and behaviour. Lit components render the chrome (all in light
//  DOM, so the global stylesheet + book themes apply) and delegate
//  every action here. DOM lookups use the stable ids from the
//  original BookCraft markup.
// ═══════════════════════════════════════════════════════════════
import type { BookTheme, DocMode, PreviewMode } from './types.js';
import { THEME_LABELS } from './types.js';
import { SAMPLE, QUESTION_SAMPLE, NOTES_SAMPLE } from './sample.js';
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
  theme: BookTheme = 'classic';
  isDark = true;
  previewMode: PreviewMode = 'book';
  margin = '2.4cm';
  fontSize = '11.5pt';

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
  isMobile = false;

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
    this.render();
    ed?.focus();
    this.checkMobile();
    window.addEventListener('resize', () => this.checkMobile());
    this.setStatus('Ready — BookCraft');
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
    };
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

    prev.innerHTML = buildSinglePage(body, this.theme, this.margin, this.fontSize, this.decor(), this.docMode);

    const pageInfo = document.getElementById('page-info');
    if (pageInfo) pageInfo.textContent = '';

    highlightCode(prev);
    renderMermaid(prev);
    if (this.docMode === 'book') setTimeout(() => generateTOC(prev), 50);
    if (this.previewMode === 'plain') this.applyPreviewModeStyles();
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
    setVal('#mob-doc-mode');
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
    dim('mob-undo-btn', noUndo);
    dim('mob-redo-btn', noRedo);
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
    const btn = document.getElementById('theme-label-btn');
    btn?.setAttribute('label', THEME_LABELS[t]);
    document.querySelectorAll('.theme-opt').forEach((o) => o.classList.remove('active'));
    document.getElementById('t-' + t)?.classList.add('active');
    const overlay = document.getElementById('overlay-theme') as (HTMLElement & { hide?: () => void }) | null;
    overlay?.hide?.();
    this.syncMobThemeChips(t);
    void this.render();
    this.setStatus('Theme → ' + THEME_LABELS[t]);
  }

  setPreviewMode(mode: PreviewMode, element?: Element): void {
    this.previewMode = mode;
    const tabs = document.querySelector('.preview-tabs');
    if (tabs && element) {
      [...tabs.children].forEach((el) => {
        if (el === element) el.removeAttribute('outline');
        else el.setAttribute('outline', '');
      });
    }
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

  private syncPageSettings(): void {
    const ctrl = document.getElementById('page-settings-ctrl') as
      (HTMLElement & { margin?: string; fontSize?: string }) | null;
    if (ctrl) { ctrl.margin = this.margin; ctrl.fontSize = this.fontSize; }
    const setVal = (id: string, v: string) => {
      const el = document.getElementById(id) as (HTMLElement & { value?: string }) | null;
      if (el) el.value = v;
    };
    setVal('mob-sel-margin', this.margin);
    setVal('mob-sel-fs', this.fontSize);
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

  // ── Dark mode ──────────────────────────────────────────────
  setDark(dark: boolean): void {
    this.isDark = dark;
    window.isDark = dark;
    document.body.classList.toggle('light-app', !dark);
    const toggle = document.getElementById('dark-toggle') as (HTMLElement & { checked?: boolean }) | null;
    if (toggle) toggle.checked = dark;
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
      mode: this.docMode,
      theme: this.theme,
      margin: this.margin,
      fontSize: this.fontSize,
      headerBlob: this.headerBlob,
      wmBlob: this.wmBlob,
      wmRotate: this.wmRotate,
      wmOpacity: this.wmOpacity,
    };
  }

  doPrint(): void { doPrint(this.margin, this.fontSize); }
  downloadAIInstructions(): void {
    downloadAIInstructions();
    this.closeModal('ai-guide-modal');
    this.setStatus('✓ AI instruction file downloaded');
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
      this.setStatus('✓ HTML exported');
      return;
    }

    if (type === 'epub') {
      this.showToast('Building EPUB on server…', 'info', true);
      try {
        const { blob, filename } = await exportEPUB(this.ctx());
        dlBlob(blob, filename);
        this.hideToast();
        this.setStatus('✓ EPUB exported');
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

  // ── Mobile ─────────────────────────────────────────────────
  checkMobile(): void {
    const wasMobile = this.isMobile;
    this.isMobile = window.innerWidth <= 768;
    const show = (id: string, on: boolean, disp = 'flex') => {
      const el = document.getElementById(id);
      if (el) el.style.display = on ? disp : 'none';
    };
    show('mob-topbar', this.isMobile);
    show('mobile-tabs', this.isMobile);
    show('mob-toolbar', this.isMobile);
    const tb = document.getElementById('tb');
    if (tb) tb.style.display = this.isMobile ? 'none' : '';
    const sb = document.getElementById('statusbar');
    if (sb) sb.style.display = this.isMobile ? 'none' : 'flex';
    if (this.isMobile && !wasMobile) this.switchMobileTab('editor');
  }

  switchMobileTab(tab: 'editor' | 'preview'): void {
    const editorPanel = document.getElementById('editor-panel');
    const previewPanel = document.getElementById('preview-panel');
    const editorTab = document.getElementById('mob-editor-tab');
    const previewTab = document.getElementById('mob-preview-tab');
    if (!editorPanel || !previewPanel) return;
    if (tab === 'editor') {
      editorPanel.style.setProperty('display', 'flex', 'important');
      previewPanel.style.setProperty('display', 'none', 'important');
      editorTab?.classList.add('active');
      previewTab?.classList.remove('active');
      this.editor?.focus();
    } else {
      editorPanel.style.setProperty('display', 'none', 'important');
      previewPanel.style.setProperty('display', 'flex', 'important');
      editorTab?.classList.remove('active');
      previewTab?.classList.add('active');
    }
  }

  openMobSheet(): void {
    document.getElementById('mob-sheet-overlay')?.classList.add('open');
    document.getElementById('mob-sheet')?.classList.add('open');
  }
  closeMobSheet(): void {
    document.getElementById('mob-sheet-overlay')?.classList.remove('open');
    document.getElementById('mob-sheet')?.classList.remove('open');
  }
  private syncMobThemeChips(name: BookTheme): void {
    (['classic', 'handwritten', 'modern', 'academic'] as BookTheme[]).forEach((t) => {
      document.getElementById('mob-t-' + t)?.classList.toggle('active', t === name);
    });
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
