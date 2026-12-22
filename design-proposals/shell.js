/* Shared Lumen app shell wiring: sidebar navigation (uwc-sidebar) + dark-mode toggle.
   Each page sets <body data-module="..." data-active="..."> and a window.MODULE_NAV group. */
const MODULES = [
  { id: 'bookcraft',  label: 'BookCraft',  icon: 'journal-richtext',   href: 'bookcraft.html' },
  { id: 'resume',     label: 'ResumeForge', icon: 'file-earmark-person', href: 'resume.html' },
  { id: 'pdfstudio',  label: 'PDF Studio', icon: 'file-earmark-pdf',   href: 'pdfstudio.html' },
  { id: 'proshot',    label: 'ProShot',    icon: 'person-bounding-box', href: 'proshot.html' },
];
const mod = document.body.dataset.module;
const sidebar = document.querySelector('uwc-sidebar');
const group = (window.MODULE_NAV || []);
sidebar.items = [
  ...group,
  { id: 'suite', label: 'UWC Kit Tools', icon: 'grid-1x2', items: MODULES.map(m => ({ ...m, id: 'mod-' + m.id })) },
];
sidebar.activeItem = sidebar.items.flatMap(g => g.items || [g]).find(i => i.id === document.body.dataset.active) || null;
sidebar.addEventListener('uwc-item-select', e => { const h = e.detail.item.href; if (h) location.href = h; });

document.querySelectorAll('[data-toggle-sidebar]').forEach(b => b.addEventListener('uwc-click', () => sidebar.toggle()));
document.querySelectorAll('[data-toggle-scheme]').forEach(b => b.addEventListener('uwc-click', () => {
  const r = document.documentElement, dark = r.dataset.uwcColorScheme !== 'dark';
  r.dataset.uwcColorScheme = dark ? 'dark' : 'light';
  b.setAttribute('icon', dark ? 'sun' : 'moon');
}));

/* Declarative data for components whose props are arrays: data-options / data-items / data-ticks */
document.querySelectorAll('[data-options]').forEach(el => { const v = el.getAttribute('value'); el.options = JSON.parse(el.dataset.options); if (v != null) el.value = v; });
document.querySelectorAll('[data-items]').forEach(el => { el.items = JSON.parse(el.dataset.items); });
