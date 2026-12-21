// Root-relative media paths in the content ("/media/...") are served under the site's base.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const u = (p?: string | null) => (p && p.startsWith('/') && !p.startsWith('//') ? BASE + p : p ?? '');
export const srcset = (s: string) => s.split(',').map((part) => { const [url, ...rest] = part.trim().split(/\s+/); return [u(url), ...rest].join(' '); }).join(', ');
