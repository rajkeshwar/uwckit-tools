export interface App {
  readonly id: string;
  readonly icon: string;
  readonly imgW: number;
  readonly imgH: number;
  readonly name: string;
  readonly tagline: string;
  readonly img: string;
  readonly url: string;
  readonly anchor: string;
  readonly badge: string;
  readonly accent: string;
  readonly accentBg: string;
  readonly accentMuted: string;
  readonly accentSolid: string;
  readonly buttonVariant: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'help' | 'danger' | 'contrast';
  readonly miniSub: string;
  readonly shortDesc: string;
  readonly longDesc: string;
  readonly features: readonly string[];
}

export interface TrustItem {
  readonly label: string;
}

export interface MenuItem {
  label?: string;
  items?: MenuItem[];
  url?: string;
  target?: string;
  separator?: boolean;
  command?: (event: { originalEvent: Event; item: MenuItem }) => void;
}
