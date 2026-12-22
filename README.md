# uwckit-tools

A monorepo of **privacy-first, in-browser document tools**, each built as a
TypeScript + [Lit 3](https://lit.dev) web-component app and bundled with
[Rollup](https://rollupjs.org). The shared design language comes from
[`@uwckit/components`](https://components.uwckit.com/), loaded via CDN.

Everything runs **client-side** — your files never leave the browser. (The one
exception is BookCraft's EPUB export, which uses a small Vercel serverless
function; HTML and PDF export stay fully local.)

## Modules

| Module | Name | What it does |
|---|---|---|
| [`uwc-bookcraft`](uwc-bookcraft/) | **BookCraft** | Markdown Book Studio — write in Markdown, preview a paginated book, export to HTML / PDF / EPUB. Also has Question-paper and Notes modes. |
| [`uwc-resume`](uwc-resume/) | **ResumeForge** | ATS Markdown résumé builder — live preview across seven designs, export to PDF or DOCX. |
| [`uwc-pdfstudio`](uwc-pdfstudio/) | **FolioForge / PDF Studio** | In-browser PDF studio — merge, compress, images→PDF, sign & annotate, extract text → DOCX. |
| [`uwc-proshot`](uwc-proshot/) | **ProShot Studio** | AI headshot suite — background removal, smart crop, passport-print layout, enhance. Plugin architecture. |

Each module has its own README with architecture details, the plugin/component
API, and module-specific notes.

## Tech stack

- **Lit 3** web components + **TypeScript** (strict)
- **@web/dev-server** (esbuild TS transform) for development
- **Rollup 4** (`@web/rollup-plugin-html`) for production bundles → `dist/`
- **[`@uwckit/components`](https://components.uwckit.com/)** as the shared design
  system, loaded via CDN

Workspaces are managed with **npm workspaces** (see the root
[`package.json`](package.json)).

## Getting started

```bash
# install all workspaces from the repo root
npm install

# run a module's dev server (auto-opens the browser)
npm run start:bookcraft     # BookCraft   (also the default: npm run dev / npm start)
npm run start:resume        # ResumeForge
npm run start:pdfstudio     # PDF Studio
npm run start:proshot       # ProShot Studio
```

Each `start:*` script delegates to that workspace, e.g.
`npm run dev -w uwc-bookcraft`.

## Build & typecheck

```bash
npm run build       # build every workspace that defines a build script
npm run typecheck   # tsc --noEmit across all workspaces

# or target a single module
npm run build -w uwc-resume
```

## Repository layout

```
.
├── package.json          npm-workspaces root (scripts + workspace list)
├── api/                  shared Vercel serverless functions (e.g. export-epub.js)
├── samples/              sample input documents
├── uwc-bookcraft/        BookCraft — Markdown Book Studio
├── uwc-resume/           ResumeForge — ATS résumé builder
├── uwc-pdfstudio/        FolioForge — PDF & document studio
└── uwc-proshot/          ProShot Studio — AI headshot suite
```

## License

The monorepo root is licensed ISC; each module is MIT (see the module's
`package.json`).

## Shared frame, SEO and deployment

**Shared Lumen frame.** All tools are meant to sit in `<tools-frame>` ([shared/tools-frame.ts](shared/tools-frame.ts)):
`uwc-sidebar` (brand, tool nav, cross-tool links, dark-mode toggle) + `uwc-toolbar` header + status bar, with
slots `header-start|center|end`, default (workspace) and `status-start|end`. Currently used by **BookCraft** and
**ResumeForge**; **PDF Studio** and **ProShot** still use their own UI and will be migrated next.
Design mock-ups: [design-proposals/](design-proposals/).

**SEO.** Search copy lives in one file, [seo/content.mjs](seo/content.mjs). `npm run seo` writes the generated
`<title>`, meta, Open Graph, JSON-LD (WebApplication + FAQPage + BreadcrumbList) and a crawlable content section
(features, how it works, FAQ, internal links) into each app's `index.html` between `seo:*` marker comments.
`npm run og` regenerates the 1200×630 share images in `seo/og/` (needs Chrome).

**Hosting on one domain.** `npm run build:site` builds every tool with its sub-path base and assembles `site-dist/`:
`/` (hub), `/bookcraft/`, `/resume/`, `/pdfstudio/`, `/proshot/`, `sitemap.xml`, `robots.txt`, `og/`.
The origin comes from `SITE_URL` (default `https://tools.uwckit.com`):

```bash
SITE_URL=https://tools.uwckit.com npm run build:site
```

Production uses five Vercel projects, one per app/subdomain — see [DEPLOY.md](DEPLOY.md). (`site-dist/` is a legacy single-domain build.)
Per-app dev servers still work (`npm run start:resume` etc. serve from the repo root).
