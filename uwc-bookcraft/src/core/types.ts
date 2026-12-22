// ═══════════════════════════════════════════════════════════════
//  BookCraft — shared types
// ═══════════════════════════════════════════════════════════════

/** The four book/paper themes that style the rendered preview & exports. */
export type BookTheme = 'classic' | 'handwritten' | 'modern' | 'academic';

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

export const MARGIN_OPTIONS: SelectOption[] = [
  { label: 'Narrow', value: '1.5cm' },
  { label: 'Normal', value: '2.4cm' },
  { label: 'Wide',   value: '3.2cm' },
];

export type PaperSize = 'a5' | 'a4' | 'letter';

/** Paper presets: preview width, aspect ratio and the CSS @page size keyword. */
export const PAPERS: Record<PaperSize, { label: string; width: string; ratio: string; css: string; short: string }> = {
  a5:     { label: 'A5 (book)', width: '559px', ratio: '148 / 210',  css: 'A5',     short: 'A5' },
  a4:     { label: 'A4',        width: '794px', ratio: '210 / 297',  css: 'A4',     short: 'A4' },
  letter: { label: 'Letter',    width: '816px', ratio: '8.5 / 11',   css: 'letter', short: 'Letter' },
};

export const PAPER_OPTIONS: SelectOption[] = (Object.keys(PAPERS) as PaperSize[]).map((k) => ({ label: PAPERS[k].label, value: k }));

export const FONTSIZE_OPTIONS: SelectOption[] = [
  { label: 'Small (9 pt)',       value: '9pt'    },
  { label: 'Normal (10.5 pt)',   value: '10.5pt' },
  { label: 'Standard (11.5 pt)', value: '11.5pt' },
  { label: 'Large (13 pt)',      value: '13pt'   },
  { label: 'X-Large (15 pt)',    value: '15pt'   },
];

export const THEME_LABELS: Record<BookTheme, string> = {
  classic:     'Classic',
  handwritten: 'Handwritten',
  modern:      'Modern Clean',
  academic:    'Dark Academic',
};
