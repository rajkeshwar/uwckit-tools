// ═══════════════════════════════════════════════════════════════
//  BookCraft — shared types
// ═══════════════════════════════════════════════════════════════

/** The four book/paper themes that style the rendered preview & exports. */
export type BookTheme = 'classic' | 'handwritten' | 'modern' | 'academic';

/** Top-level document mode chosen from the header select. */
export type DocMode = 'book' | 'question' | 'notes';

export const DOC_MODE_OPTIONS: { label: string; value: DocMode; icon: string }[] = [
  { label: 'Book',     value: 'book',     icon: 'book' },
  { label: 'Question', value: 'question', icon: 'patch-question' },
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
  { label: 'Narrow (1.5 cm)', value: '1.5cm' },
  { label: 'Normal (2.4 cm)', value: '2.4cm' },
  { label: 'Wide (3.2 cm)',   value: '3.2cm' },
];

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
