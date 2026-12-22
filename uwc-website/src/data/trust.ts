import type { TrustItem } from '../types.js';

export const TRUST_ITEMS: readonly TrustItem[] = [
  { label: 'No server uploads — ever'       },
  { label: 'No account or sign-up'          },
  { label: '100% free, forever'             },
  { label: 'Works offline after first load' },
  { label: '5 powerful apps in one place'   },
] as const;
