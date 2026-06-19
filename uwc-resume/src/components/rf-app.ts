// ═══════════════════════════════════════════════════════════════
//  <rf-app> — ResumeForge application shell. Composes the header
//  menubar, the editor│preview splitter, the status bar + toast and
//  the dialogs, then boots the AppController once the full light-DOM
//  tree (incl. child components) has rendered.
// ═══════════════════════════════════════════════════════════════
import { LitElement, html, type TemplateResult } from 'lit';
import { controller } from '../core/controller.js';
import { BIODATA_SAMPLE } from '../core/sample.js';
import './rf-header.js';
import './rf-dialogs.js';

interface EditorChange { html: string; text: string; }

export class RfApp extends LitElement {
  createRenderRoot(): HTMLElement { return this; }

  firstUpdated(): void {
    // Wait for child custom elements to render their light DOM, then init.
    requestAnimationFrame(() => requestAnimationFrame(() => controller.init()));
  }

  private onPhoto(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (file) controller.setPhotoFile(file);
    (e.target as HTMLInputElement).value = '';
  }

  render(): TemplateResult {
    return html`
      <rf-header></rf-header>

      <!-- Hidden photo picker, opened from the header "Photo" button -->
      <input type="file" id="photo-input" accept="image/*" style="display:none"
        @change=${(e: Event) => this.onPhoto(e)}>

      <!-- MAIN LAYOUT: editor | preview -->
      <uwc-splitter id="main" state-key="resumeforge-layout" gutter-size="4">
        <uwc-splitter-panel id="editor-panel" size="44">
          <div class="panel-bar">
            <span class="panel-label">
              <uwc-icon name="pencil" size="13px"></uwc-icon>
              <span id="editor-mode-label">Markdown Editor</span>
            </span>
            <div class="panel-badges">
              <span class="pbadge" id="editor-mode-badge">Markdown</span>
              <span class="pbadge" id="wcount">0 words</span>
            </div>
          </div>
          <!-- Resume mode: Markdown source -->
          <textarea id="editor" spellcheck="false"
            placeholder="Write your resume in Markdown…"></textarea>
          <!-- Bio Data mode: rich-text editor for non-technical users -->
          <uwc-editor id="bio-editor" fluid style="display:none"
            label="Bio-Data editor"
            placeholder="Fill in your biodata details…"
            .value=${BIODATA_SAMPLE}
            @uwc-change=${(e: Event) => {
              const d = (e as CustomEvent<EditorChange>).detail;
              controller.setBioHtml(d.html, d.text);
            }}></uwc-editor>
        </uwc-splitter-panel>

        <uwc-splitter-panel id="preview-panel">
          <div class="panel-bar preview-toolbar">
            <span class="panel-label"><uwc-icon name="eye" size="13px"></uwc-icon> Resume Preview</span>
            <div class="panel-badges">
              <span class="pbadge" id="pgcount">1 page</span>
              <span class="pbadge" id="tplname">Classic Standard</span>
            </div>
          </div>
          <div id="preview-scroll">
            <div class="resume-page" id="resume-page"></div>
          </div>
        </uwc-splitter-panel>
      </uwc-splitter>

      <!-- STATUS BAR -->
      <div id="statusbar">
        <div class="status-dot"></div>
        <span>ATS Compliant</span>
        <span id="status-msg" class="status-spacer">Ready — ResumeForge</span>
        <span id="ccount">0 chars</span>
      </div>
      <uwc-toast id="app-toast" position="bottom-center" life="3000"></uwc-toast>

      <rf-dialogs></rf-dialogs>
    `;
  }
}

customElements.define('rf-app', RfApp);
