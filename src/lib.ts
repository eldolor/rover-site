/** A site-internal link that respects the base path GitHub Pages serves from. */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

export const REPO = 'https://github.com/eldolor/physical-ai-rover';

export function fmtDate(d: Date): string {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

/**
 * Google Analytics 4 measurement ID: the one place it is set.
 * While it is the placeholder, no analytics script is rendered or loaded.
 */
export const GA_MEASUREMENT_ID = 'G-XXXXXXXXXX';
const GA_PLACEHOLDER = 'G-XXXXXXXXXX';

/** True once a real measurement ID replaces the placeholder. */
export function analyticsEnabled(id: string = GA_MEASUREMENT_ID): boolean {
  return id !== GA_PLACEHOLDER && /^G-[A-Z0-9]{4,}$/.test(id);
}
