# uwckit-tools — Monorepo & `uwc-docforge` Implementation Plan

> Status: **IMPLEMENTED** (all 8 phases). `uwckit-tools` is now a simple
> npm-workspaces monorepo; `uwc-docforge` produces **Books**, **Resumes**, and
> **Indian-marriage Biodatas** from Markdown on one shared engine, built on
> `@uwckit/components`. Typecheck + production build + dev-server smoke test all pass.
> See `uwc-docforge/README.md` for usage.

---

## 1. Goal

One application (`uwc-docforge`) offers three Markdown-to-PDF document types that
all share **one engine**:

```
Markdown (+ custom syntax) → parse to structure → template/theme render → A4 paginate → export (Print-to-PDF / DOCX)
```

| Mode | Source app | Notes |
|------|-----------|-------|
| **ResumeForge** | `samples/resumeforge.html` | header + keyworded sections, 7 templates |
| **BookCraft** | `samples/bookcraft.html` | `:::cover/:::chapter/:::callout/:::toc/:::two-col`, TOC, watermark |
| **BiodataForge** | NEW | resume-style parser, matrimony sections, traditional/modern/minimal templates |

The other two monorepo packages (`uwc-pdfstudio`, `uwc-proshot`) are just linked.

---

## 2. Monorepo (simple npm workspaces — no pnpm, no lerna)

Existing folders stay where they are; the root becomes a private workspace root.

```jsonc
// uwckit-tools/package.json
{
  "name": "uwckit-tools",
  "private": true,
  "workspaces": ["uwc-pdfstudio", "uwc-proshot", "uwc-docforge"],
  "scripts": {
    "build":     "npm run build --workspaces --if-present",
    "typecheck": "npm run typecheck --workspaces --if-present",
    "dev":       "npm run dev -w uwc-docforge"
  }
}
```

A single `npm install` at root links packages and dedupes shared deps
(`lit`, `typescript`, `rollup`).

---

## 3. UI design principle — `@uwckit/components` is the primary design source

Two kinds of styling, kept strictly separate:

1. **App chrome** (header, editor, split, dropdowns, dialogs, buttons, toasts) →
   **100% `@uwckit/components`** in default form. Adjustments go through **theme
   tokens** (`--uwc-*`, `data-uwc-theme`), not hand-written rules. Target: ~zero custom CSS.
2. **Printed document interior** (resume/book/biodata templates) → **bespoke,
   isolated print CSS** (mm-precise `@page` layouts). This *is* the product; uwckit
   components do not render into a print window, so this CSS is unavoidable and is
   **not** a customization of uwckit (it never touches uwckit components).

> "minimal css" = as little custom CSS as possible on chrome. Not the LESS preprocessor.

### Chrome → component mapping (verified via UWC MCP)

| App chrome | uwckit component |
|---|---|
| App header | `uwc-toolbar` (start/center/end slots) |
| Mode switch (Book·Resume·Biodata) | `uwc-selectbutton` → `uwc-change` |
| Template picker | `uwc-dropdown` |
| Editor \| Preview split | `uwc-splitter` + `uwc-splitter-panel` (`stateKey` persists size) |
| Markdown source editor | `uwc-textarea` (monospace via token) |
| Export PDF / DOCX | `uwc-splitbutton` (primary + menu items) |
| Photo upload | `uwc-fileupload` |
| Format / Callouts / Layout menus (book) | `uwc-menu` / `uwc-menubar` |
| Print-tip & info modals | `uwc-dialog` |
| Toasts / status | `uwc-toast` / `uwc-message` / `uwc-badge` |
| Layout scaffolding | `uwc-flex` / `uwc-stack` / `uwc-box` / `uwc-container` |

Native HTML stays only for: textarea text editing, the rendered-markdown nodes
(`<h1>/<p>/<ul>`…), and the print-window document.

**Theming:** `data-uwc-theme` on `<html>` (default/material/fluent/m3-material),
reuse pdfstudio `ThemeService` for light/dark, all chrome tweaks live in one
`styles/tokens.css` as `--uwc-*` overrides.

---

## 4. `uwc-docforge` structure

```
uwc-docforge/
├─ src/
│  ├─ core/                      # SHARED engine (no UI)
│  │  ├─ MarkdownEngine.ts       #   marked + custom-syntax preprocessor
│  │  ├─ Paginator.ts            #   A4 pagination (from bookcraft)
│  │  ├─ ExportService.ts        #   print-to-PDF + DOCX blob
│  │  ├─ ThemeService.ts         #   light/dark (ported from pdfstudio)
│  │  └─ DocModeRegistry.ts      #   self-registering modes (PluginRegistry pattern)
│  ├─ modes/                     # 3 doc types — each owns its print-CSS templates
│  │  ├─ resume/  (parser + 7 templates + sample)
│  │  ├─ book/    (custom tags + theme + TOC/watermark)
│  │  └─ biodata/ (NEW: matrimony parser + 3 templates)
│  ├─ ui/                        # thin Lit wrappers COMPOSING uwckit components
│  │  ├─ df-editor.ts            #   wraps uwc-textarea
│  │  └─ df-preview.ts           #   render host for paginated HTML
│  ├─ styles/
│  │  ├─ tokens.css              #   ONLY chrome CSS: a few --uwc-* overrides
│  │  └─ templates/*.css         #   document print CSS (isolated, per mode)
│  ├─ app/  df-app-shell.ts      # uwc-toolbar + uwc-selectbutton + uwc-splitter
│  └─ main.ts                    # entry: import order core → ui → modes → shell
├─ index.html                    # loads uwckit theme + data-uwc-theme + entry
├─ package.json / tsconfig.json / rollup.config.js / web-dev-server.config.mjs
```

### `DocMode` interface (the architect's seam)

```ts
interface DocMode {
  id: 'book' | 'resume' | 'biodata';
  name: string; icon: string; badge?: string;
  templates: Template[];
  parse(markdown: string): ParsedDoc;
  render(doc: ParsedDoc, tpl: Template): string;   // → HTML string
  sampleMarkdown: string;
  customSyntax?: SyntaxRule[];
}
```

Each mode self-registers with `DocModeRegistry` on import (same pattern as
`uwc-pdfstudio/src/core/PluginRegistry.ts`). The app shell reads the registry to
build the mode switcher and template dropdown.

---

## 5. Implementation phases

1. **Workspaces** — root `package.json`; `npm install`; confirm pdfstudio/proshot still build.
2. **Scaffold `uwc-docforge`** — rollup/tsconfig/web-dev-server from pdfstudio; add
   `@uwckit/components`; `index.html` wires uwckit theme + `data-uwc-theme`; empty `tokens.css`.
3. **App shell with uwckit chrome** — `uwc-toolbar` + `uwc-selectbutton` + `uwc-splitter`
   (`uwc-textarea` | preview) + `uwc-splitbutton` + `uwc-dialog`/`uwc-toast`, on a stub engine.
4. **Shared engine** — port MarkdownEngine / Paginator / ExportService into `core/`.
5. **`modes/resume`** — port 7 templates + parser.
6. **`modes/book`** — port custom tags, themes, TOC, watermark.
7. **`modes/biodata`** (NEW) — matrimony parser (Personal / Family / Education & Career /
   Horoscope / Contact / Preferences) + 3 templates + `uwc-fileupload` photo.
8. **Polish** — audit chrome uses tokens only; each mode's template CSS is self-contained.

---

## 6. Conventions

- TypeScript + Lit, ESM, rollup build (matches `uwc-pdfstudio`).
- `marked` for Markdown (as in both samples).
- Consult the `modern-web-guidance` skill before writing HTML/CSS/client-JS.
- Keep chrome CSS in `styles/tokens.css` only; document CSS in `styles/templates/`.
