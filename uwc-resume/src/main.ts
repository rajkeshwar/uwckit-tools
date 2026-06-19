/**
 * ResumeForge — entry point.
 *
 * @uwckit/components (+ @uwckit/layouts) are loaded via CDN in index.html
 * and register the uwc-* custom elements globally — they are the design
 * source of truth. This module injects two stylesheets — the workspace
 * chrome and the resume templates — then defines and mounts <rf-app>,
 * which boots the AppController.
 *
 * The template stylesheet is kept in its own <style id="rf-templates">
 * element so the PDF / DOCX exporters can read it back verbatim.
 */
import { chromeCss } from './styles/chrome.js';
import { templatesCss } from './styles/templates.js';
import { biodataCss } from './styles/biodata.js';
// Defines <rf-app> and its children. Lit's first render is deferred to a
// microtask, so the synchronous CSS injection below still runs first.
import './components/rf-app.js';

function injectStyle(id: string, css: string): void {
  const style = document.createElement('style');
  style.id = id;
  style.textContent = css;
  document.head.appendChild(style);
}

injectStyle('rf-chrome', chromeCss);
// Resume + biodata template CSS share one element so the PDF / DOCX
// exporters (which read #rf-templates) pick up both.
injectStyle('rf-templates', templatesCss + biodataCss);

// Public API for external consumers / debugging.
export { controller } from './core/controller.js';
export * from './core/types.js';
