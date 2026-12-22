/**
 * BookCraft — entry point.
 *
 * @uwckit/components (+ @uwckit/layouts) are loaded via CDN in index.html
 * and register the uwc-* custom elements globally — they are the design
 * source of truth. This module injects the BookCraft chrome stylesheet
 * (app-frame layout + the six book themes from styles/themes.ts + minimal uwc-* token tweaks),
 * then defines and mounts <bc-app>, which boots the AppController.
 */
import { chromeCss } from './styles/chrome.js';
// Defines <bc-app> and its children. Lit's first render is deferred to a
// microtask, so the synchronous CSS injection below still runs first.
import './components/bc-app.js';

// Inject the single chrome stylesheet before the app paints.
const style = document.createElement('style');
style.id = 'bc-chrome-css';
style.textContent = chromeCss;
document.head.appendChild(style);

// Public API for external consumers / debugging.
export { controller } from './core/controller.js';
export * from './core/types.js';
