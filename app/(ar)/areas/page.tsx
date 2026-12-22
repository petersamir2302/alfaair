import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { AREA_PAGES } from '@/lib/areas';
import { OG_IMAGE, BUSINESS, SITE_URL } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo';

const description =
  'المناطق اللي ألفا إير بتوصّل وتركّب فيها تكييفات كاريير وميديا: التجمع الخامس والسادس، العاصمة الإدارية، مدينة نصر، عين شمس، مصر الجديدة وكل القاهرة الكبرى.';

export const metadata: Metadata = {
  title: 'المناطق اللي بنخدمها: توصيل وتركيب تكييفات في القاهرة الكبرى',
  description,
  alternates: { canonical: `${SITE_URL}/areas` },
  openGraph: { url: `${SITE_URL}/areas`, title: 'المناطق اللي بنخدمها | ألفا إير', description, images: [OG_IMAGE] },
};

export default function AreasPage() {
  const withPage = new Map(AREA_PAGES.map((a) => [a.nameAr, a.slug]));
  return (
    <main className="min-h-screen">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'المناطق اللي بنخدمها', path: '/areas' },
        ])}
      />
      <Header />
      <div className="container mx-auto px-4 pb-10 pt-20 md:pt-28">
        <h1 className="mb-3 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">المناطق اللي بنخدمها</h1>
        <p className="mb-6 max-w-3xl leading-relaxed text-slate-700">
          ألفا إير بتبيع وتوصّل وتركّب وتعمل صيانة لتكييفات كاريير وميديا في القاهرة الكبرى كلها، ومحلنا في {BUSINESS.streetAr}. التوصيل والتركيب من 700 لـ 2,000 جنيه حسب القدرة والمكان، وبنقولك التكلفة بالظبط قبل ما تأكد.
        </p>

        <h2 className="mb-3 text-xl font-bold text-slate-900">صفحات المناطق</h2>
        <ul className="mb-8 grid max-w-3xl gap-3 sm:grid-cols-2">
          {AREA_PAGES.map((a) => (
            <li key={a.slug}>
              <Link href={`/areas/${a.slug}`} className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-sky-300 hover:shadow">
                <span className="block font-bold text-slate-900">{a.titleAr}</span>
                <span className="mt-1 block text-sm text-slate-600">{a.descriptionAr}</span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 className="mb-3 text-xl font-bold text-slate-900">كل المناطق</h2>
        <ul className="flex max-w-3xl flex-wrap gap-2">
          {BUSINESS.areasAr.map((name) => {
            const slug = withPage.get(name) ?? (name.startsWith('التجمع') || name === 'القاهرة الجديدة' ? 'new-cairo' : name.startsWith('العاصمة') ? 'new-capital' : undefined);
            return (
              <li key={name}>
                {slug ? (
                  <Link href={`/areas/${slug}`} className="inline-block rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-800 hover:bg-sky-100">
                    {name}
                  </Link>
                ) : (
                  <span className="inline-block rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700">{name}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
