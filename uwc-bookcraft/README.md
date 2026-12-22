# uwc-bookcraft

**BookCraft — Markdown Book Studio.** Write in Markdown, preview a paginated
book, and export to **HTML**, **PDF** (print), or **EPUB**. A TypeScript + Lit
rewrite of the original single-file BookCraft app, built on
[`@uwckit/components`](https://components.uwckit.com/) as the design system.

Part of the `uwckit-tools` monorepo.

## Stack

- **Lit 3** web components (rendered in light DOM so the global book themes apply)
- **TypeScript** (strict)
- **@web/dev-server** for development (esbuild TS transform)
- **Rollup** for production bundling (`@web/rollup-plugin-html`)
- **@uwckit/components** + **@uwckit/layouts** — loaded via CDN in `index.html`
  (the source of truth for the design system; only minimal layout-level CSS is
  overridden in `src/styles/chrome.ts`)

## Develop

```bash
# from the monorepo root
npm install
npm run start:bookcraft     # or: npm run dev -w uwc-bookcraft
```

## Build

```bash
npm run build -w uwc-bookcraft   # tsc --noEmit + rollup → dist/
```

## EPUB export

EPUB is generated server-side by the Vercel serverless function in
[`api/export-epub.js`](api/export-epub.js) (uses `epub-gen-memory`). The client
POSTs `{ title, author, theme, chapters }` to `/api/export-epub`. On Vercel the
function is deployed automatically; see `vercel.json`. EPUB export therefore
requires running on Vercel (or `vercel dev`) — HTML and PDF export work fully
client-side.

## Project layout

```
api/export-epub.js          Vercel serverless EPUB generator
index.html                  CDN links (uwckit, marked, highlight.js, mermaid) + <bc-app>
src/
  main.ts                   Injects chrome CSS, defines & mounts <bc-app>
  styles/themes.ts          The six book themes: tokens, CSS, Mermaid config, fonts, EPUB CSS
  styles/chrome.ts          App-frame layout + page chrome + minimal uwc tokens
  core/
    controller.ts           AppController — all state + behaviour
    markdown.ts             Custom :::tag processing, pagination, TOC
    export.ts               HTML / print-PDF / EPUB export
    images.ts               In-memory image store + compression
    sample.ts               Bundled sample doc + AI instruction file
    types.ts                Shared types & option tables
  components/
    bc-app.ts               Shell: toolbar + editor│preview + statusbar + dialogs
    bc-toolbar.ts           Desktop toolbar (menus, theme, export, dark toggle)
    bc-page-settings.ts     Margin / font-size dropdowns
    bc-mobile.ts            Mobile bars + slide-up "All Tools" sheet
    bc-dialogs.ts           Image / header / watermark / AI-guide / print dialogs
```

## Document modes

A **Book / Question / Notes** select in the header (centered) switches the
document mode. Each mode re-renders the same editor content with its own rules
(switching only swaps in that mode's bundled sample if the editor still holds a
sample, never your own content).

- **Book** — the full studio: cover banner, auto TOC, chapter breaks, page
  breaks, header/watermark, themes, paginated PDF/EPUB. Sample: `core/sample.ts`.
- **Question** — school question-paper builder. No book banner / TOC. Sample:
  `core/question.ts`.
- **Notes** — all the book formatting, but compact: no banner, no TOC, no page
  breaks, tighter spacing. Sample: `core/notes.ts`.

## Markdown tags

**Shared (all modes)**
`==highlight==`, `[[kbd: Key]]`, `[[blank]]` / `[[blank:N]]` (inline fill-in),
callouts (`:::info` `:::warning` `:::danger` `:::tip` `:::note` `:::sidebar`),
`:::two-col`, `:::figure{caption}`, and **Mermaid** diagrams via a
```` ```mermaid ```` fenced block or `:::mermaid … :::` (flowcharts, geometric &
math diagrams). Diagrams render at one standard size (`--mermaid-width` in
`chrome.ts`) so they look consistent across modes.

**Book**
`:::cover`, `:::toc:::`, `:::chapter{N}`, `:::pagebreak:::`.

**Question**
- `:::paper … :::` — exam header (`school` / `title` / `subtitle` / `time` /
  `marks`) plus Name · Roll No · Class/Sec · Date fill-in fields.
- `:::section{Section A — 5 × 1 = 5}:::` — section banner.
- `:::answer{N}:::` / `:::lines{N}:::` — N ruled answer lines (default 1).
- `:::match … :::` — match-the-following; lines `left | right`, dotted endpoints
  to draw between.
- `:::sum{+}` / `:::sum{−}` — vertical column arithmetic, operands one per line,
  rule + two blank answer rows like a maths workbook.
- `:::sums{+}` — a wrapping row of independent sum problems (blank line separates
  each), auto-labelled (a)(b)(c)…, to save vertical space.
- `:::pyramid` — addition pyramid (each box is the sum of the two below it); rows
  top→bottom, `_` marks a blank to fill. Multiple pyramids flow into a grid.
- `:::shapes` — real geometric SVG shapes to name (triangle, square, rectangle,
  circle, pentagon, hexagon, star, …) with a write-on line under each.
- `:::mcq … :::` — first line is the question, `- option` lines become A) B) C)
  with tick boxes laid out in a row.
