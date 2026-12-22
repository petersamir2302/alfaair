import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from './Header';
import { FaqSection, faqJsonLd } from './FaqSection';
import { BUSINESS, OG_IMAGE, SITE_URL, whatsappLink } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo';
import type { InfoPageData, InfoSection } from '@/lib/info-pages';

export function infoMetadata(d: InfoPageData): Metadata {
  return {
    title: d.title,
    description: d.description,
    alternates: { canonical: `${SITE_URL}${d.path}` },
    openGraph: { url: `${SITE_URL}${d.path}`, title: d.title, description: d.description, images: [OG_IMAGE] },
  };
}

function Section({ s }: { s: InfoSection }) {
  const List = s.ordered ? 'ol' : 'ul';
  return (
    <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm md:p-8">
      <h2 className="mb-3 text-xl font-extrabold text-slate-900 md:text-2xl">{s.h}</h2>
      {s.p?.map((t) => <p key={t} className="mb-2 leading-relaxed text-slate-700">{t}</p>)}
      {s.list && (
        <List className={`grid gap-2 pr-5 leading-relaxed text-slate-700 ${s.ordered ? 'list-decimal' : 'list-disc'}`}>
          {s.list.map((t) => <li key={t}>{t}</li>)}
        </List>
      )}
      {s.table && (
        // A real table from tablets up; on phones each row becomes a small stacked block.
        <table className="block w-full border-collapse text-right text-sm md:table md:text-base">
          <thead className="hidden md:table-header-group">
            <tr>{s.table.head.map((h) => <th key={h} scope="col" className="border-b-2 border-sky-200 bg-sky-50 px-3 py-2.5 font-bold text-slate-900">{h}</th>)}</tr>
          </thead>
          <tbody className="block md:table-row-group">
            {s.table.rows.map((r) => (
              <tr key={r[0]} className="block border-b border-slate-100 py-3 align-top md:table-row md:py-0">
                {r.map((c, i) => i === 0
                  ? <th key={i} scope="row" className="block text-base font-bold text-slate-900 md:table-cell md:px-3 md:py-2.5">{c}</th>
                  : (
                    <td key={i} className="mt-1 block leading-relaxed text-slate-700 md:mt-0 md:table-cell md:px-3 md:py-2.5">
                      <span className="font-bold text-sky-800 md:hidden">{s.table!.head[i]}: </span>{c}
                    </td>
                  ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {s.links && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {s.links.map((l) => (
            <li key={l.href}><Link href={l.href} className="inline-block rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-100">{l.label}</Link></li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** One layout for the long-form pages in lib/info-pages.ts. */
export function InfoPage({ data: d }: { data: InfoPageData }) {
  const phone = d.phone === 'service' ? { tel: BUSINESS.phone2, text: BUSINESS.phone2Display } : { tel: BUSINESS.phone, text: BUSINESS.phoneDisplay };
  return (
    <main className="min-h-screen">
      <JsonLd
        data={d.service
          ? {
              '@context': 'https://schema.org',
              '@type': 'Service',
              name: d.service.nameAr,
              alternateName: d.service.nameEn,
              serviceType: d.service.nameEn,
              url: `${SITE_URL}${d.path}`,
              description: d.description,
              provider: { '@id': `${SITE_URL}/#business`, '@type': 'HVACBusiness', name: 'Alfa Air', alternateName: 'ألفا إير', telephone: BUSINESS.phone, url: SITE_URL },
              areaServed: { '@type': 'Place', name: 'Greater Cairo, Egypt' },
            }
          : {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: d.h1,
              description: d.description,
              inLanguage: 'ar-EG',
              dateModified: d.updated,
              datePublished: '2026-12-22',
              mainEntityOfPage: `${SITE_URL}${d.path}`,
              image: `${SITE_URL}/og-alfa-air.jpg`,
              author: { '@id': `${SITE_URL}/#business`, '@type': 'Organization', name: 'ألفا إير', url: SITE_URL },
              publisher: { '@id': `${SITE_URL}/#business`, '@type': 'Organization', name: 'ألفا إير', url: SITE_URL },
            }}
      />
      <JsonLd data={faqJsonLd(d.faq)} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'الرئيسية', path: '/' }, { name: d.crumb, path: d.path }])} />
      <Header />
      <div className="container mx-auto max-w-5xl px-4 pb-10 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <span className="font-semibold text-slate-800">{d.crumb}</span>
        </nav>
        <h1 className="mb-3 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">{d.h1}</h1>
        <p className="mb-5 max-w-3xl text-lg leading-relaxed text-slate-700">{d.intro}</p>
        <div className="mb-7 flex flex-wrap gap-3">
          <a href={whatsappLink(d.waText)} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white hover:bg-emerald-700">اسأل على الواتساب</a>
          <a href={`tel:${phone.tel}`} className="rounded-xl bg-slate-900 px-5 py-3 font-bold text-white hover:bg-slate-700" dir="ltr">{phone.text}</a>
        </div>
        <div className="grid gap-5">{d.sections.map((s) => <Section key={s.h} s={s} />)}</div>
        <div className="mt-10"><FaqSection items={d.faq} /></div>
      </div>
    </main>
  );
}
