import Link from 'next/link';
import { CATEGORY_PAGES } from '@/lib/catalog';

/** Internal links to the SEO landing pages (/ac/<slug>). Server component. */
export function CategoryLinks({ current, title }: { current?: string; title?: string }) {
  return (
    <section data-reveal className="mb-8 md:mb-12">
      {title && <h2 className="mb-3 text-lg font-extrabold text-slate-900 md:text-2xl">{title}</h2>}
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap">
        {CATEGORY_PAGES.map((c) => (
          <Link
            key={c.slug}
            href={`/ac/${c.slug}`}
            aria-current={current === c.slug ? 'page' : undefined}
            className={`whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
              current === c.slug
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-800 shadow-sm hover:border-primary hover:text-primary-dark'
            }`}
          >
            {c.shortAr}
          </Link>
        ))}
      </div>
    </section>
  );
}
