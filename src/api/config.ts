/**
 * Where the API lives, set at build time per environment (VITE_API_BASE_URL).
 * It is the full prefix in front of the spec's paths, for example
 * `https://api.example.com/tax/v1`. The default `/tax/v1` is for local
 * development, where the dev server proxies `/tax/v1` to a real tax-service.
 */
export const DEFAULT_API_BASE_URL = '/tax/v1';

export function apiBaseUrl(): string {
  const configured: unknown = import.meta.env.VITE_API_BASE_URL;
  return typeof configured === 'string' && configured !== ''
    ? configured.replace(/\/+$/, '')
    : DEFAULT_API_BASE_URL;
}

/** Where the feedback service lives when the build does not say: for a dev server that proxies `/feedback/v1`. */
export const DEFAULT_FEEDBACK_BASE_URL = '/feedback/v1';

const TAX_PATH = DEFAULT_API_BASE_URL;

/**
 * Where the feedback service lives: the same host as the calculator's API, one path over. The calculator's
 * address ends in `/tax/v1`; the feedback service's is that address with `/feedback/v1` in its place.
 */
export function feedbackBaseUrl(): string {
  const configured: unknown = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured !== 'string') return DEFAULT_FEEDBACK_BASE_URL;
  const base = configured.replace(/\/+$/, '');
  return base.endsWith(TAX_PATH)
    ? `${base.slice(0, -TAX_PATH.length)}${DEFAULT_FEEDBACK_BASE_URL}`
    : DEFAULT_FEEDBACK_BASE_URL;
}
