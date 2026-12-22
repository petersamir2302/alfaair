import Link from './LocalLink';
import { MAIN_CATEGORIES } from '@/lib/catalog';

/** Internal links to the SEO landing pages (/ac/<slug>). Server component. `light` = on a light background. */
export function CategoryLinks({ current, title, light = false, lang = 'ar' }: { current?: string; title?: string; light?: boolean; lang?: 'ar' | 'en' }) {
  return (
    <section data-reveal className="mb-8 md:mb-12">
      {title && <h2 className="mb-3 text-lg font-black text-white drop-shadow md:text-2xl">{title}</h2>}
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap">
        {MAIN_CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/ac/${c.slug}`}
            aria-current={current === c.slug ? 'page' : undefined}
            className={`whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-bold backdrop-blur transition ${
              current === c.slug
                ? 'border-sky-300 bg-gradient-to-l from-[#1f5f99] to-[#3b9be8] text-white shadow-lg shadow-sky-900/30'
                : light
                  ? 'border-sky-200 bg-white text-[#12355c] hover:-translate-y-0.5 hover:border-sky-400'
                  : 'border-sky-300/30 bg-white/10 text-sky-50 hover:-translate-y-0.5 hover:bg-white hover:text-[#12355c]'
            }`}
          >
            {lang === 'ar' ? c.shortAr : c.shortEn}
          </Link>
        ))}
      </div>
    </section>
  );
}
