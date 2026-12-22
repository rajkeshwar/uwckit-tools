// ═══════════════════════════════════════════════════════════════
//  Site-wide constants shared by the four tools. The production origin is
//  injected at build time (see scripts/build-site.mjs, SITE_URL env); the
//  runtime frame only needs the module list for cross-navigation.
// ═══════════════════════════════════════════════════════════════
export interface ToolModule {
  id: 'bookcraft' | 'resume' | 'pdfstudio' | 'proshot';
  name: string;
  tagline: string;
  /** Bootstrap icon name. */
  icon: string;
  /** uwc-icon tile tone. */
  tone: 'primary' | 'success' | 'danger' | 'info' | 'warning' | 'help';
  /** Production path segment, served at https://<domain>/<path>/ */
  path: string;
  /** Monorepo folder, used for dev-server cross links. */
  dir: string;
}

export const MODULES: ToolModule[] = [
  { id: 'bookcraft', name: 'BookCraft',   tagline: 'Markdown Book Studio',   icon: 'journal-richtext',    tone: 'primary', path: 'bookcraft', dir: 'uwc-bookcraft' },
  { id: 'resume',    name: 'ResumeForge', tagline: 'ATS Résumé Builder',     icon: 'file-earmark-person', tone: 'success', path: 'resume',    dir: 'uwc-resume' },
  { id: 'pdfstudio', name: 'PDF Studio',  tagline: 'Private PDF Toolkit',    icon: 'file-earmark-pdf',    tone: 'danger',  path: 'pdfstudio', dir: 'uwc-pdfstudio' },
  { id: 'proshot',   name: 'ProShot',     tagline: 'AI Headshot Studio',     icon: 'person-bounding-box', tone: 'info',    path: 'proshot',   dir: 'uwc-proshot' },
];

/**
 * Link to a sibling tool. Handles three layouts: per-app dev servers (/uwc-x/),
 * one-subdomain-per-tool production (resume.example.com → pdfstudio.example.com)
 * and the single-domain sub-path layout (/resume/).
 */
export function moduleHref(m: ToolModule): string {
  if (location.pathname.startsWith('/uwc-')) return `/${m.dir}/`;
  const sub = location.hostname.match(/^(bookcraft|resume|pdfstudio|proshot)\.(.+)$/);
  if (sub) return `${location.protocol}//${m.path}.${sub[2]}${location.port ? ':' + location.port : ''}/`;
  return `/${m.path}/`;
}
