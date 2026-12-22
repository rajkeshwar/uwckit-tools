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
  @media (max-width: 767px) {
    .split, uwc-splitter-panel { display: block !important; width: 100% !important; height: auto !important; flex: none !important; }
    .canvas-area { height: auto; }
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
