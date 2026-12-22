import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { MAIN_CATEGORIES } from '@/lib/catalog';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { AREA_PAGES, areaBySlug } from '@/lib/areas';
import { OG_IMAGE, BUSINESS, SITE_URL, whatsappLink } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return AREA_PAGES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const area = areaBySlug(slug);
  if (!area) return { title: 'غير موجود' };
  const url = `${SITE_URL}/areas/${area.slug}`;
  return {
    title: area.titleAr,
    description: area.descriptionAr,
    alternates: { canonical: url },
    openGraph: { url, title: `${area.titleAr} | ألفا إير`, description: area.descriptionAr, images: [OG_IMAGE] },
  };
}

export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = areaBySlug(slug);
  if (!area) notFound();
  const url = `${SITE_URL}/areas/${area.slug}`;

  const serviceJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: area.titleAr,
    serviceType: 'بيع وتوصيل وتركيب وصيانة تكييفات كاريير وميديا',
    url,
    description: area.descriptionAr,
    areaServed: { '@type': 'Place', name: area.nameEn, alternateName: area.nameAr },
    provider: {
      '@type': ['Store', 'HVACBusiness'],
      '@id': `${SITE_URL}/#business`,
      name: 'Alfa Air',
      alternateName: 'ألفا إير',
      url: SITE_URL,
      telephone: BUSINESS.phone,
    },
    brand: [
      { '@type': 'Brand', name: 'Carrier' },
      { '@type': 'Brand', name: 'Midea' },
    ],
  };

  return (
    <main className="min-h-screen">
      <JsonLd data={serviceJsonLd} />
      <JsonLd data={faqJsonLd(area.faq)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'المناطق اللي بنخدمها', path: '/areas' },
          { name: area.nameAr, path: `/areas/${area.slug}` },
        ])}
      />
      <Header />
      <div className="container mx-auto px-4 pb-10 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <Link href="/areas" className="hover:text-slate-900">المناطق اللي بنخدمها</Link> <span className="mx-1">/</span>
          <span className="font-semibold text-slate-800">{area.nameAr}</span>
        </nav>
        <h1 className="mb-3 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">{area.titleAr}</h1>
        <p className="mb-6 max-w-3xl leading-relaxed text-slate-700">{area.introAr}</p>

        <div className="mb-8 flex flex-wrap gap-3">
          <a
            href={whatsappLink(`السلام عليكم، عايز أسأل عن تكييف في ${area.nameAr}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-700"
          >
            اسأل على الواتساب
          </a>
          <a href={`tel:${BUSINESS.phone}`} className="rounded-xl bg-slate-900 px-5 py-3 font-bold text-white hover:bg-slate-700" dir="ltr">
            {BUSINESS.phoneDisplay}
          </a>
        </div>

        <div className="grid max-w-3xl gap-8">
          {area.sections.map((s) => (
            <section key={s.h}>
              <h2 className="mb-2 text-xl font-bold text-slate-900 md:text-2xl">{s.h}</h2>
              {s.p.map((t) => (
                <p key={t} className="mb-2 leading-relaxed text-slate-700">{t}</p>
              ))}
              {s.links && (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {s.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="inline-block rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-sm font-semibold text-sky-800 hover:bg-sky-100">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-10">
          <h2 className="mb-3 text-xl font-bold text-slate-900 md:text-2xl">أسعار التكييفات النهارده</h2>
          <ul className="flex flex-wrap gap-2">
            <li><Link href="/products" className="inline-block rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">كل التكييفات</Link></li>
            {MAIN_CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/ac/${c.slug}`} className="inline-block rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-100">{c.titleAr}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6">
          <FaqSection items={area.faq} title="أسئلة بتتسأل كتير" />
        </div>

        <section className="mt-10 max-w-3xl">
          <h2 className="mb-2 text-lg font-bold text-slate-900">مناطق تانية بنخدمها</h2>
          <p className="leading-relaxed text-slate-700">
            {AREA_PAGES.filter((a) => a.slug !== area.slug).map((a, i) => (
              <span key={a.slug}>
                {i > 0 && '، '}
                <Link href={`/areas/${a.slug}`} className="font-semibold text-sky-800 hover:underline">{a.nameAr}</Link>
              </span>
            ))}
            {' '}— و<Link href="/areas" className="font-semibold text-sky-800 hover:underline">كل المناطق</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
