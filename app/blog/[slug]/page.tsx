import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { getAllArticles, getArticle, formatArabicDate, CATEGORY_LABELS } from '@/lib/articles';
import { CATEGORY_PAGES } from '@/lib/catalog';
import { SITE_URL, BUSINESS, whatsappLink } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return { title: 'المقال غير موجود', robots: { index: false } };
  const url = `${SITE_URL}/blog/${a.slug}`;
  return {
    title: a.title,
    description: a.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: a.title,
      description: a.description,
      publishedTime: a.date,
      modifiedTime: a.updated,
      images: [{ url: `${SITE_URL}/hero-v2.jpeg`, alt: a.title }],
    },
    twitter: { card: 'summary_large_image', title: a.title, description: a.description },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();

  const url = `${SITE_URL}/blog/${a.slug}`;
  const related = a.related
    .map((s) => CATEGORY_PAGES.find((c) => c.slug === s))
    .filter((c): c is (typeof CATEGORY_PAGES)[number] => Boolean(c));
  const more = getAllArticles().filter((x) => x.slug !== a.slug).slice(0, 4);

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: a.title,
    description: a.description,
    datePublished: a.date,
    dateModified: a.updated,
    inLanguage: 'ar-EG',
    mainEntityOfPage: url,
    image: `${SITE_URL}/hero-v2.jpeg`,
    author: { '@type': 'Organization', name: 'ألفا إير Alfa Air', url: SITE_URL },
    publisher: { '@id': `${SITE_URL}/#business` },
  };

  return (
    <main className="min-h-screen">
      <JsonLd data={articleLd} />
      {a.faq.length > 0 && <JsonLd data={faqJsonLd(a.faq)} />}
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'المدونة', path: '/blog' },
          { name: a.title, path: `/blog/${a.slug}` },
        ])}
      />
      <Header />
      <div className="container mx-auto max-w-3xl px-4 pb-12 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <Link href="/blog" className="hover:text-slate-900">المدونة</Link>
        </nav>
        <h1 className="mb-3 text-2xl font-extrabold leading-snug text-slate-900 md:text-4xl">{a.title}</h1>
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <span className="rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">{CATEGORY_LABELS[a.category] || 'نصايح'}</span>
          <span>آخر تحديث: <time dateTime={a.updated}>{formatArabicDate(a.updated)}</time></span>
          <span>· {a.readMinutes} دقايق قراية</span>
        </div>

        <article
          className="prose prose-slate max-w-none prose-headings:text-[#12355c] prose-a:text-sky-700 prose-table:text-sm prose-th:bg-sky-50 prose-th:p-2 prose-td:p-2"
          dangerouslySetInnerHTML={{ __html: a.html }}
        />

        <aside className="glass-light my-8 rounded-2xl p-5 text-center">
          <p className="mb-3 font-bold text-[#12355c]">محتار تختار؟ ابعتلنا مساحة الأوضة ونقولك القدرة المناسبة وسعرها.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={whatsappLink(`أهلاً ألفا إير، قريت مقال «${a.title}» وعايز أسأل عن تكييف مناسب.`)}
              className="rounded-full bg-[#25D366] px-5 py-2 font-bold text-white"
              target="_blank"
              rel="noopener"
            >
              اسألنا على واتساب
            </a>
            <a href={`tel:${BUSINESS.phone}`} className="rounded-full bg-[#1f5f99] px-5 py-2 font-bold text-white">
              اتصل {BUSINESS.phoneDisplay}
            </a>
          </div>
        </aside>

        {related.length > 0 && (
          <section className="mb-8">
            <h2 className="mb-3 text-xl font-bold text-[#12355c]">شوف الأسعار</h2>
            <div className="flex flex-wrap gap-2">
              {related.map((c) => (
                <Link key={c.slug} href={`/ac/${c.slug}`} className="rounded-full bg-sky-100 px-4 py-2 text-sm font-semibold text-sky-900 hover:bg-sky-200">
                  {c.titleAr}
                </Link>
              ))}
            </div>
          </section>
        )}

        {a.faq.length > 0 && <FaqSection items={a.faq} title="أسئلة شائعة" />}

        {more.length > 0 && (
          <section>
            <h2 className="mb-3 text-xl font-bold text-[#12355c]">مقالات تانية</h2>
            <ul className="space-y-2">
              {more.map((m) => (
                <li key={m.slug}>
                  <Link href={`/blog/${m.slug}`} className="text-sky-700 hover:underline">{m.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
