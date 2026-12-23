import { SITE_URL } from '@/lib/site';

export type Lang = 'ar' | 'en';

// Arabic lives at the root and English under /en, so Google sees each language as its own page.
// Articles and area pages are Arabic only.
const ENGLISH_ROOTS = ['products', 'ac', 'prices', 'calculator', 'about', 'ac-installation', 'ac-maintenance', 'choose-ac-company', 'cart', 'compare', 'favorites', 'returns'];

/** The Arabic address of a page: "/en/prices" gives "/prices". */
export function basePath(path: string): string {
  if (path === '/en') return '/';
  return path.startsWith('/en/') ? path.slice(3) : path;
}

export function hasEnglish(path: string): boolean {
  const first = basePath(path).split(/[?#]/)[0].split('/')[1] ?? '';
  return first === '' || ENGLISH_ROOTS.includes(first);
}

/** The address of an internal page in the given language; pages without an English version keep the Arabic one. */
export function localizePath(path: string, lang: Lang): string {
  if (!path.startsWith('/')) return path;
  const base = basePath(path);
  if (lang === 'ar' || !hasEnglish(base)) return base;
  return base === '/' ? '/en' : base.startsWith('/#') || base.startsWith('/?') ? `/en${base.slice(1)}` : `/en${base}`;
}

/** The same page in the other language, or its home page when that page has no translation. */
export function otherLanguagePath(path: string, lang: Lang): string {
  return lang === 'en' ? basePath(path) : hasEnglish(path) ? localizePath(path, 'en') : '/en';
}

export const absoluteUrl = (path: string, lang: Lang = 'ar') => {
  const local = localizePath(path, lang);
  return local === '/' ? SITE_URL : `${SITE_URL}${local}`;
};

/** canonical + hreflang for a page that exists in both languages. */
export function alternatesFor(path: string, lang: Lang) {
  const ar = absoluteUrl(path, 'ar');
  return { canonical: absoluteUrl(path, lang), languages: { 'ar-EG': ar, 'en-EG': absoluteUrl(path, 'en'), 'x-default': ar } };
}
