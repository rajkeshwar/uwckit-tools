import { css } from 'lit';

/**
 * Shared overrides that give every tool panel the proposal's layout:
 * stage on the left, a fixed-width inspector on the right, flat sections.
 */
export const PANEL_OVERRIDES = css`
  .split { display: flex !important; flex-direction: row !important; height: 100% !important; width: 100%; --uwc-splitter-border: none; --uwc-splitter-radius: 0; }
  uwc-splitter-panel { min-height: 0; }
  .canvas-area { background: var(--uwc-surface-sunken) !important; height: 100%; }
  ps-collapsible-sidebar { height: 100%; box-sizing: border-box; border-right: 0 !important; }
  /* Phones: no splitter — the stage fills the screen and the controls live in
     a bottom sheet (see ps-collapsible-sidebar), so gutter and tab rail go. */
  @media (max-width: 768px) {
    .split { flex-direction: column !important; }
    .split > .uwc-splitter__gutter, ps-tabbar { display: none !important; }
    .split > uwc-splitter-panel:first-of-type { flex: 1 1 auto !important; width: 100% !important; min-height: 0; }
    .split > uwc-splitter-panel:last-of-type { flex: 0 0 0 !important; width: 0 !important; height: 0 !important; min-height: 0; overflow: hidden; }
    .canvas-toolbar { padding: .4rem .75rem 0 !important; min-height: 0; }
    .canvas-body { padding: .75rem !important; }
  }
  .canvas-body { align-items: center; }
  .canvas-body > * { zoom: var(--ps-zoom, 1); }
  .canvas-toolbar { background: transparent !important; border-bottom: 0 !important; padding: .5rem 1rem 0 !important; }
  .section { padding: 0 1rem 1rem !important; border: 0 !important; }
  .section-title, .label { font: 700 .68rem var(--uwc-font-family); letter-spacing: .1em; text-transform: uppercase; color: var(--uwc-text-muted); margin: 0 0 .5rem; display: block; }
  .section uwc-message { display: block; }
  .section-stack { display: grid; gap: .5rem; }
  .info-line { font-size: .72rem; color: var(--uwc-text-muted); }
`;
