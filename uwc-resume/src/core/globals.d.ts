// Ambient declarations for the global UMD library loaded via CDN in
// index.html (marked) and the loosely-typed @uwckit/* custom elements.

interface MarkedStatic {
  parse(src: string): string;
  setOptions(opts: Record<string, unknown>): void;
  use(opts: Record<string, unknown>): void;
}

declare const marked: MarkedStatic;

// uwc-* custom elements expose imperative APIs (show/hide/add/...) and
// arbitrary attributes; treat them loosely in templates and lookups.
declare namespace JSX {
  interface IntrinsicElements {
    [tag: string]: unknown;
  }
}
