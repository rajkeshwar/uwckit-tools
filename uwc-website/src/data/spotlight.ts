export const FEATURES = [
  {
    title: 'Web Standards First',
    desc: 'Built on Lit and Custom Elements — works in any framework or no framework at all.',
  },
  {
    title: 'Five Built-in Themes',
    desc: 'Lumen, Classic, Material, Fluent and Material 3 — switch with a single HTML attribute.',
  },
  {
    title: 'Keyboard & ARIA Ready',
    desc: 'Every component ships with full keyboard navigation and WCAG 2.1 AA accessibility.',
  },
  {
    title: 'Zero Framework Lock-in',
    desc: 'Drop into React, Vue, Angular, Svelte, or plain HTML — no wrappers needed.',
  },
  {
    title: 'Production-Grade Quality',
    desc: 'Battle-tested in production across all five UWCkit apps.',
  },
  {
    title: 'Live Documentation',
    desc: 'Interactive examples, full API tables, and copy-ready code for every component.',
  },
] as const;

export const STATS = [
  { number: '50+', label: 'Components' },
  { number: '5',   label: 'Built-in Themes' },
  { number: '0',   label: 'Framework Lock-in' },
  { number: 'AA',  label: 'WCAG Accessible' },
] as const;

export const APPS_USING = ['ResumeForge', 'PDF Studio', 'ProShot', 'UWCPen', 'BookCraft'] as const;
