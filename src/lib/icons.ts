import type { IconNode } from 'lucide';

/** A brand's mark: one filled path on a 24 by 24 grid, as simple-icons has them. */
export interface BrandIcon {
  path: string;
}

/** A Lucide icon (drawn as lines) or a brand's mark (filled). */
export type SiteIcon = IconNode | BrandIcon;

export const isBrandIcon = (icon: SiteIcon): icon is BrandIcon => !Array.isArray(icon);
