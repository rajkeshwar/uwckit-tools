// ═══════════════════════════════════════════════════════════════
//  ResumeForge — shared types
// ═══════════════════════════════════════════════════════════════

/** Top-level document mode chosen from the centered header switch. */
export type DocMode = 'resume' | 'biodata';

export const MODE_OPTIONS: { label: string; value: DocMode; icon: string }[] = [
  { label: 'Resume',   value: 'resume',  icon: 'file-earmark-person' },
  { label: 'Bio Data', value: 'biodata', icon: 'heart' },
];

/** The seven resume templates that style the rendered preview & exports. */
export type TemplateKey =
  | 'classic' | 'modern' | 'executive' | 'compact' | 'ats'
  | 'fancy1' | 'fancy2';

/** A template descriptor for the header menubar. */
export interface TemplateOption {
  label: string;
  value: TemplateKey;
  /** Bootstrap icon name (uwc-icon / uwc-menubar item icon). */
  icon: string;
  /** Grouping label shown in the menubar submenu. */
  group: 'Professional' | 'Fancy';
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  { label: 'Classic Standard', value: 'classic',   icon: 'file-earmark-text', group: 'Professional' },
  { label: 'Modern Blue',      value: 'modern',     icon: 'palette',           group: 'Professional' },
  { label: 'Executive Gold',   value: 'executive',  icon: 'star',              group: 'Professional' },
  { label: 'Compact Max',      value: 'compact',    icon: 'lightning-charge',  group: 'Professional' },
  { label: 'Minimal ATS',      value: 'ats',        icon: 'robot',             group: 'Professional' },
  { label: 'Elegant Green',    value: 'fancy1',     icon: 'tree',              group: 'Fancy' },
  { label: 'Dark Sidebar',     value: 'fancy2',     icon: 'layout-sidebar',    group: 'Fancy' },
];

export const TEMPLATE_NAMES: Record<TemplateKey, string> = {
  classic:   'Classic Standard',
  modern:    'Modern Blue',
  executive: 'Executive Gold',
  compact:   'Compact Max',
  ats:       'Minimal ATS',
  fancy1:    'Elegant Green',
  fancy2:    'Dark Sidebar',
};

/** The decorative marriage-biodata frames available in Bio Data mode. */
export type BiodataTemplateKey = 'blossom' | 'goldleaf' | 'royal' | 'maple';

export interface BiodataTemplateOption {
  label: string;
  value: BiodataTemplateKey;
  /** Bootstrap icon name. */
  icon: string;
}

export const BIODATA_TEMPLATE_OPTIONS: BiodataTemplateOption[] = [
  { label: 'Floral Blush',  value: 'blossom',  icon: 'flower1' },
  { label: 'Golden Frame',  value: 'goldleaf', icon: 'flower2' },
  { label: 'Royal Ornate',  value: 'royal',    icon: 'award' },
  { label: 'Autumn Maple',  value: 'maple',    icon: 'tree' },
];

export const BIODATA_TEMPLATE_NAMES: Record<BiodataTemplateKey, string> = {
  blossom:  'Floral Blush',
  goldleaf: 'Golden Frame',
  royal:    'Royal Ornate',
  maple:    'Autumn Maple',
};

/** A resume section: an H2 heading plus its rendered HTML blocks. */
export interface ResumeSection {
  title: string;
  items: string[];
}

/** The structured resume parsed from the Markdown source. */
export interface ResumeData {
  name: string;
  subtitle: string;
  /** Raw contact HTML (paragraphs of pipe-separated items + links). */
  contact: string;
  sections: ResumeSection[];
}

/** A uwc-menubar / uwc-menu item descriptor. */
export interface MenuItem {
  label?: string;
  icon?: string;
  command?: () => void;
  separator?: boolean;
  items?: MenuItem[];
}
