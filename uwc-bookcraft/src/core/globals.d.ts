// Ambient declarations for the global UMD libraries loaded via CDN in
// index.html (marked + highlight.js) and the @uwckit/* custom elements.

interface MarkedRenderer {
  image: (href: string, title: string | null, text: string) => string;
  [key: string]: unknown;
}

interface MarkedStatic {
  parse(src: string): string;
  use(opts: Record<string, unknown>): void;
  Renderer: { new (): MarkedRenderer };
}

interface HljsStatic {
  highlightElement(el: Element): void;
}

interface MermaidStatic {
  initialize(config: Record<string, unknown>): void;
  run(opts: { nodes: ArrayLike<Element> }): Promise<void>;
}

declare const marked: MarkedStatic;
declare const hljs: HljsStatic;
declare const mermaid: MermaidStatic | undefined;

interface Window {
  isDark: boolean;
}

// uwc-* custom elements expose imperative APIs (show/hide/add/...) and
// arbitrary attributes; treat them loosely in templates and lookups.
declare namespace JSX {
  interface IntrinsicElements {
    [tag: string]: unknown;
  }
}
