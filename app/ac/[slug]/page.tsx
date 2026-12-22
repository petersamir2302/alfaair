import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { ProductList } from '@/components/ProductList';
import { CategoryLinks } from '@/components/CategoryLinks';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { CATEGORY_PAGES, categoryBySlug, formatPrice, productPath, relatedCategories, seriesName } from '@/lib/catalog';
import { ROOM_SIZES } from '@/lib/rooms';
import { getBrands, getProducts } from '@/lib/data';
import { OG_IMAGE, SITE_URL } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd, itemListJsonLd } from '@/lib/seo';
import type { FaqItem } from '@/lib/faq';

export const revalidate = 300;

export function generateStaticParams() {
  return CATEGORY_PAGES.map((c) => ({ slug: c.slug }));
}

const year = () => new Date().getFullYear();

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cat = categoryBySlug(slug);
  if (!cat) return { title: 'غير موجود' };
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const list = products.filter((p) => cat.match(p, brands));
  const prices = list.map((p) => p.price).filter((x): x is number => !!x);
  const from = prices.length ? ` تبدأ من ${formatPrice(Math.min(...prices))}` : '';
  return {
    title: `${cat.titleAr} ${year()}`,
    description: `${cat.titleAr} ${year()}: ${list.length} موديل${from} عند ألفا إير، الموزع المعتمد. بضمان الوكيل، وتوصيل وتركيب في القاهرة الكبرى.`,
    alternates: { canonical: `${SITE_URL}/ac/${cat.slug}` },
    openGraph: { url: `${SITE_URL}/ac/${cat.slug}`, title: `${cat.titleAr} ${year()} | ألفا إير`, images: [OG_IMAGE] },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = categoryBySlug(slug);
  if (!cat) notFound();

  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const list = products.filter((p) => cat.match(p, brands));
  const priced = list.filter((p) => p.price);
  const cheapest = priced.length ? priced.reduce((a, b) => (a.price! <= b.price! ? a : b)) : null;
  const priciest = priced.length ? priced.reduce((a, b) => (a.price! >= b.price! ? a : b)) : null;

  const low = (test: (p: (typeof list)[number]) => boolean) =>
    priced.filter(test).reduce<(typeof list)[number] | null>((a, b) => (!a || b.price! < a.price! ? b : a), null);
  const combo = Boolean(cat.parents);
  const cold = combo ? low((p) => !p.hot && !p.inverter) : null;
  const hot = combo ? low((p) => p.hot && !p.inverter) : null;
  const inv = combo ? low((p) => !p.hot && p.inverter) : null;
  const room = combo ? ROOM_SIZES.find((r) => cat.parents!.includes(r.slug)) : undefined;
  const related = relatedCategories(cat);
  const byPrice = [...priced].sort((a, b) => a.price! - b.price!);

  const faq: FaqItem[] = [
    cheapest && {
      q: `أرخص ${cat.shortAr === 'كونسيلد' ? 'تكييف كونسيلد' : cat.shortAr} سعره كام؟`,
      a: `أرخص موديل عندنا دلوقتي ${cheapest.name_ar} بسعر ${formatPrice(cheapest.price!)}${
        priciest && priciest.id !== cheapest.id ? `، والأغلى ${priciest.name_ar} بسعر ${formatPrice(priciest.price!)}` : ''
      }. الأسعار بتتحدّث باستمرار حسب السوق.`,
    },
    cold && hot && {
      q: `الفرق كام بين بارد فقط وبارد ساخن في ${cat.shortAr}؟`,
      a: `أرخص بارد فقط ${formatPrice(cold.price!)} وأرخص بارد ساخن ${formatPrice(hot.price!)}، يعني الفرق حوالي ${formatPrice(hot.price! - cold.price!)}. البارد ساخن بيستاهل لو هتستعمله تدفئة في الشتا.`,
    },
    cold && inv && {
      q: `الإنفرتر أغلى بكام في ${cat.shortAr}؟`,
      a: `أرخص إنفرتر بارد فقط ${inv.name_ar} بسعر ${formatPrice(inv.price!)}، يعني أغلى من العادي بحوالي ${formatPrice(inv.price! - cold.price!)}. الإنفرتر بيستاهل أكتر كل ما ساعات التشغيل زادت.`,
    },
    room && {
      q: `${room.hp} حصان بيكفي أوضة كام متر؟`,
      a: `${room.from ? `من ${room.from} لحد` : 'لحد'} حوالي ${room.to} متر مربع في الظروف العادية. لو دور أخير أو شمس قوية بعد الضهر أو مطبخ مفتوح، خد القدرة اللي بعدها.`,
    },
    {
      q: 'الأسعار دي شاملة التركيب؟',
      a: 'السعر للجهاز. التوصيل والتركيب من 700 لـ 2,000 جنيه حسب القدرة والمكان، وبنقولك التكلفة بالظبط قبل ما تأكد الطلب.',
    },
    {
      q: 'الأجهزة أصلية وعليها ضمان؟',
      a: 'أيوه، ألفا إير موزع معتمد لكاريير وميديا، وكل الأجهزة جديدة بضمان الوكيل الرسمي.',
    },
  ].filter(Boolean) as FaqItem[];

  return (
    <main className="min-h-screen">
      <JsonLd data={itemListJsonLd(list, cat.titleAr)} />
      <JsonLd data={faqJsonLd(faq)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'الرئيسية', path: '/' },
          { name: 'كل التكييفات', path: '/products' },
          { name: cat.titleAr, path: `/ac/${cat.slug}` },
        ])}
      />
      <Header />
      <div className="container mx-auto px-4 pb-4 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <Link href="/products" className="hover:text-slate-900">كل التكييفات</Link> <span className="mx-1">/</span>
          <span className="font-semibold text-slate-800">{cat.shortAr}</span>
        </nav>
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">
          {cat.titleAr} {year()}
        </h1>
        <p className="mb-5 max-w-3xl leading-relaxed text-slate-600">{cat.introAr}</p>
        <CategoryLinks current={cat.slug} light />
        {combo && byPrice.length > 0 && (
          <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <h2 className="mb-3 text-lg font-extrabold text-slate-900 md:text-xl">{cat.titleAr} من الأرخص للأغلى</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-sm md:text-base">
                <thead className="bg-sky-50 text-slate-700">
                  <tr>
                    <th scope="col" className="p-2.5 font-bold">الموديل</th>
                    <th scope="col" className="p-2.5 font-bold">النوع</th>
                    <th scope="col" className="p-2.5 font-bold">السعر</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {byPrice.map((p) => (
                    <tr key={p.id}>
                      <th scope="row" className="p-2.5 font-bold"><Link href={productPath(p)} className="text-sky-800 hover:underline">{seriesName(p)}</Link></th>
                      <td className="p-2.5 text-slate-700">{p.hot ? 'بارد ساخن' : 'بارد فقط'}{p.inverter ? '، إنفرتر' : ''}</td>
                      <td className="whitespace-nowrap p-2.5 font-bold text-slate-900">{formatPrice(p.price!)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        <ProductList initialProducts={list} brands={brands} />
        {related.length > 0 && (
          <nav className="mt-8" aria-label="أسعار قريبة">
            <h2 className="mb-3 text-lg font-extrabold text-slate-900">{combo ? 'قارن بأسعار تانية' : 'أسعار بالتفصيل'}</h2>
            <ul className="flex flex-wrap gap-2">
              {related.map((c) => (
                <li key={c.slug}><Link href={`/ac/${c.slug}`} className="inline-block rounded-full border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-50">{c.titleAr}</Link></li>
              ))}
            </ul>
          </nav>
        )}
        <p className="mt-6 text-sm text-slate-600">
          <Link href="/prices" className="font-semibold text-sky-800 hover:underline">كل أسعار التكييفات في جدول واحد</Link>
          {' · '}
          <Link href="/calculator" className="font-semibold text-sky-800 hover:underline">احسب القدرة المناسبة لأوضتك</Link>
        </p>
        <div className="mt-10">
          <FaqSection items={faq} title={`أسئلة عن ${cat.titleAr}`} />
        </div>
      </div>
    </main>
  );
}
