// ═══════════════════════════════════════════════════════════════
//  BookCraft — shared types
// ═══════════════════════════════════════════════════════════════

import { THEMES, type ThemeId } from '../styles/themes.js';

/** The six book themes (see styles/themes.ts) that style the preview and every export. */
export type BookTheme = ThemeId;

/** Top-level document mode chosen from the header select. */
export type DocMode = 'book' | 'question' | 'notes';

export const DOC_MODE_OPTIONS: { label: string; value: DocMode; icon: string }[] = [
  { label: 'Book',     value: 'book',     icon: 'book' },
  { label: 'Question paper', value: 'question', icon: 'patch-question' },
  { label: 'Notes',    value: 'notes',    icon: 'journal-text' },
];

/** Preview rendering mode in the right pane. */
export type PreviewMode = 'book' | 'plain';

/** A labelled option for uwc-dropdown / native selects. */
export interface SelectOption {
  label: string;
  value: string;
}

/** A stored, in-memory (blob-backed) image referenced from Markdown. */
export interface StoredImage {
  blobUrl: string;
  blob: Blob;
  mimeType: string;
  w: number;
  h: number;
}

/** A chapter payload sent to the /api/export-epub serverless function. */
export interface EpubChapter {
  title: string;
  content: string;
}

/** A uwc-menu item descriptor. */
export interface MenuItem {
  label?: string;
  icon?: string;
  command?: () => void;
  separator?: boolean;
  danger?: boolean;
}

/** Side margins for A4 / Letter (A5 scales them by 0.7). Code, diagrams and tables
 *  extend a quarter of the margin into it, so they get a wider measure than the text. */
export const MARGIN_OPTIONS: SelectOption[] = [
  { label: 'Narrow (2 cm)',   value: '2cm' },
  { label: 'Normal (3 cm)',   value: '3cm' },
  { label: 'Wide (3.5 cm)',   value: '3.5cm' },
];

export type PaperSize = 'a5' | 'a4' | 'letter';

/** Paper presets: preview width, aspect ratio and the CSS @page size keyword. */
export const PAPERS: Record<PaperSize, { label: string; width: string; ratio: string; css: string; short: string; heightMm: number; marginScale: number }> = {
  a4:     { label: 'A4',        width: '794px', ratio: '210 / 297',  css: 'A4',     short: 'A4',     heightMm: 297,   marginScale: 1 },
  a5:     { label: 'A5 (book)', width: '559px', ratio: '148 / 210',  css: 'A5',     short: 'A5',     heightMm: 210,   marginScale: 0.7 },
  letter: { label: 'Letter',    width: '816px', ratio: '8.5 / 11',   css: 'letter', short: 'Letter', heightMm: 279.4, marginScale: 1 },
};

/** The chosen margin, scaled for the paper (A5 pages get proportionally smaller margins). */
export function effectiveMargin(margin: string, paper: PaperSize): string {
  const m = margin.match(/^([\d.]+)(cm|mm|in|px|pt)$/);
  if (!m) return margin;
  const v = parseFloat(m[1]!) * PAPERS[paper].marginScale;
  return `${+v.toFixed(3)}${m[2]}`;
}

export const PAPER_OPTIONS: SelectOption[] = (Object.keys(PAPERS) as PaperSize[]).map((k) => ({ label: PAPERS[k].label, value: k }));

export const FONTSIZE_OPTIONS: SelectOption[] = [
  { label: 'Small (9 pt)',       value: '9pt'    },
  { label: 'Normal (10.5 pt)',   value: '10.5pt' },
  { label: 'Standard (11.5 pt)', value: '11.5pt' },
  { label: 'Large (13 pt)',      value: '13pt'   },
  { label: 'X-Large (15 pt)',    value: '15pt'   },
];

export const THEME_LABELS = Object.fromEntries(THEMES.map((t) => [t.id, t.label])) as Record<BookTheme, string>;

/** EPUB colour edition: dark pages (default) or light pages for e-ink readers. */
export type EpubEdition = 'dark' | 'light';
