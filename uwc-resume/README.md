# uwc-resume

**ResumeForge — ATS Markdown Resume Builder.** Write your resume in Markdown,
preview it live across seven designs, and export to **PDF** (print) or **DOCX**.
A TypeScript + Lit rewrite of the original single-file ResumeForge app, built on
[`@uwckit/components`](https://components.uwckit.com/) as the design system.

Part of the `uwckit-tools` monorepo.

## Stack

- **Lit 3** web components (rendered in light DOM so the resume template CSS applies)
- **TypeScript** (strict)
- **@web/dev-server** for development (esbuild TS transform)
- **Rollup** for production bundling (`@web/rollup-plugin-html`)
- **@uwckit/components** + **@uwckit/layouts** — loaded via CDN in `index.html`
  (the source of truth for the design system; only the workspace chrome and the
  resume templates are provided locally in `src/styles/`)

## Develop

```bash
# from the monorepo root
npm install
npm run start:resume     # or: npm run dev -w uwc-resume
```

## Build

```bash
npm run build -w uwc-resume   # tsc --noEmit && rollup -c  → dist/
```

## Architecture

The app is a thin Lit chrome over a framework-free core. A single
`AppController` owns all state (current template, photo) and behaviour; the Lit
components render the UI in **light DOM** and delegate every action to it.

```
src/
  main.ts                 entry — injects chrome + template CSS, mounts <rf-app>
  components/
    rf-app.ts             shell: header, editor│preview splitter, status bar, toast
    rf-header.ts          uwc-menubar header (Template / File / Export menus + actions)
    rf-dialogs.ts         uwc-dialog overlays (print tip)
  core/
    controller.ts         single owner of app state + behaviour
    markdown.ts           marked config + structured parseResume()
    templates.ts          the seven template renderers (ResumeData → HTML)
    export.ts             print-to-PDF popup + Word (.doc) export
    sample.ts             bundled sample resume
    types.ts              shared types + template registry
  styles/
    chrome.ts             dark workspace shell CSS (injected as <style id="rf-chrome">)
    templates.ts          resume template CSS (injected as <style id="rf-templates">)
```

### uwc-components used

`uwc-menubar` (header menus), `uwc-button` (built-in Bootstrap icons — no inline
SVG in button content), `uwc-icon` (panel labels), `uwc-splitter` /
`uwc-splitter-panel` (editor│preview), `uwc-dialog` (print tip) and `uwc-toast`
(export feedback).

### Templates

Classic Standard · Modern Blue · Executive Gold · Compact Max · Minimal ATS ·
Elegant Green · Dark Sidebar. The Elegant Green contact bar uses inline SVG
icons by design — the rendered resume must stay self-contained so it survives
the standalone PDF and DOCX exports, where the uwc runtime is not present.
