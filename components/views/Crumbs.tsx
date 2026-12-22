import Link from '@/components/LocalLink';
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo';
import type { Lang } from '@/lib/locale';

export interface Crumb { name: string; path: string }

export const homeCrumb = (lang: Lang): Crumb => ({ name: lang === 'ar' ? 'الرئيسية' : 'Home', path: '/' });
export const productsCrumb = (lang: Lang): Crumb => ({ name: lang === 'ar' ? 'كل التكييفات' : 'All air conditioners', path: '/products' });

/** Breadcrumb trail, visible and as structured data. */
export function Crumbs({ items, lang }: { items: Crumb[]; lang: Lang }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items, lang)} />
      <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
        {items.map((c, i) => (
          <span key={c.path}>
            {i > 0 && <span className="mx-1">/</span>}
            {i < items.length - 1 ? <Link href={c.path} className="hover:text-slate-900">{c.name}</Link> : <span className="font-semibold text-slate-800">{c.name}</span>}
          </span>
        ))}
      </nav>
    </>
  );
}
