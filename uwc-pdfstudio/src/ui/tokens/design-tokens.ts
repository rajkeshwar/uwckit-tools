import { css } from 'lit';

/**
 * Shadow-scoped helper tokens for the plugin panels.
 *
 * Everything visual comes from the @uwckit Lumen theme (`--uwc-*`, inherited
 * through the shadow boundary). Only values Lumen does not define live here,
 * under the `--ps-*` prefix so they can never collide with the theme.
 */
export const BASE_STYLES = css`
  *, *::before, *::after { box-sizing: border-box; }
  :host {
    font-family: var(--uwc-font-family);
    color: var(--uwc-text);
    --ps-text-xs: .75rem;  --ps-text-sm: .8125rem; --ps-text-base: .875rem;
    --ps-text-md: .9375rem; --ps-text-lg: 1.125rem; --ps-text-xl: 1.375rem; --ps-text-2xl: 1.75rem;
    --ps-weight-normal: 400; --ps-weight-medium: 500; --ps-weight-semibold: 600; --ps-weight-bold: 700;
    --ps-leading-normal: 1.5; --ps-leading-relaxed: 1.75;
    --ps-duration-fast: 120ms; --ps-duration-normal: 200ms; --ps-ease: cubic-bezier(.4, 0, .2, 1);
    --ps-btn-h: var(--uwc-control-height-md, 2.5rem);
    --ps-ai: var(--uwc-color-help, #8b5cf6);
    --ps-ai-soft: color-mix(in srgb, var(--ps-ai) 12%, transparent);
    --ps-primary-soft: color-mix(in srgb, var(--uwc-color-primary) 12%, transparent);
    --ps-surface-hover: color-mix(in srgb, var(--uwc-text) 5%, transparent);
    --ps-border-strong: color-mix(in srgb, var(--uwc-text) 22%, var(--uwc-border));
    --ps-text-disabled: color-mix(in srgb, var(--uwc-text-muted) 60%, transparent);
  }
`;
