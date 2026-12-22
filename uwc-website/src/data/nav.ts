import type { MenuItem } from '../types.js';
import { scrollToSection } from '../utils/scroll.js';

export const NAV: MenuItem[] = [
  {
    label: 'Tools',
    items: [
      { label: 'ResumeForge',      url: 'https://resume.uwckit.com/',   target: '_blank' },
      { label: 'PDF Studio',        url: 'https://pdfstudio.uwckit.com/', target: '_blank' },
      { label: 'ProShot Studio',    url: 'https://proshot.uwckit.com/',  target: '_blank' },
      { label: 'UWCPen Playground', url: 'https://playground.uwckit.com/',      target: '_blank' },
      { separator: true },
      { label: 'BookCraft',         url: 'https://bookcraft.uwckit.com/',     target: '_blank' },
    ],
  },
  { label: 'Resume',     command: () => scrollToSection('resumeforge') },
  { label: 'PDF',        command: () => scrollToSection('pdfstudio')   },
  { label: 'Photo',      command: () => scrollToSection('proshot')     },
  { label: 'Playground', command: () => scrollToSection('uwcpen')      },
  { label: 'BookCraft',  command: () => scrollToSection('bookcraft')   },
];
