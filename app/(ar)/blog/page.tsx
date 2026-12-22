import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { getAllArticles, formatArabicDate, CATEGORY_LABELS } from '@/lib/articles';
import { OG_IMAGE, SITE_URL } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'نصايح ومقالات التكييف: اختيار وأسعار وصيانة',
  description:
    'مقالات ألفا إير عن التكييفات في مصر: تكييف كام حصان لأوضتك، إنفرتر ولا عادي، كاريير ولا ميديا، والصيانة. من موزع معتمد لكاريير وميديا.',
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: { url: `${SITE_URL}/blog`, title: 'نصايح ومقالات التكييف | ألفا إير', type: 'website', images: [OG_IMAGE] },
};

export default function BlogPage() {
  const articles = getAllArticles();
  return (
    <main className="min-h-screen">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'المدونة', path: '/blog' },
        ])}
      />
      <Header />
      <div className="container mx-auto max-w-5xl px-4 pb-12 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <span className="font-semibold text-slate-800">المدونة</span>
        </nav>
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">نصايح ومقالات التكييف</h1>
        <p className="mb-8 max-w-3xl leading-relaxed text-slate-600">
          كل اللي محتاج تعرفه قبل ما تشتري تكييف أو تصونه، من فريق ألفا إير، الموزع المعتمد لكاريير وميديا.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {articles.map((a) => (
            <article key={a.slug} className="glass-light rounded-2xl p-5 transition hover:ring-2 hover:ring-sky-300">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="rounded-full bg-sky-100 px-2 py-0.5 font-semibold text-sky-800">
                  {CATEGORY_LABELS[a.category] || 'نصايح'}
                </span>
                <time dateTime={a.updated}>{formatArabicDate(a.updated)}</time>
                <span>· {a.readMinutes} دقايق قراية</span>
              </div>
              <h2 className="mb-2 text-lg font-bold text-[#12355c]">
                <Link href={`/blog/${a.slug}`} className="hover:underline">{a.title}</Link>
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">{a.description}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
