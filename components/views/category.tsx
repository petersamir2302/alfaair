import type { Metadata } from 'next';
import Link from '@/components/LocalLink';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { ProductList } from '@/components/ProductList';
import { CategoryLinks } from '@/components/CategoryLinks';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { Crumbs, homeCrumb, productsCrumb } from './Crumbs';
import { CATEGORY_PAGES, categoryBySlug, categoryText, formatPrice, productPath, relatedCategories, seriesName } from '@/lib/catalog';
import { ROOM_SIZES } from '@/lib/rooms';
import { forCards, getBrands, getProducts } from '@/lib/data';
import { OG_IMAGE } from '@/lib/site';
import { absoluteUrl, alternatesFor, type Lang } from '@/lib/locale';
import { JsonLd, itemListJsonLd } from '@/lib/seo';
import type { FaqItem } from '@/lib/faq';
import type { Product } from '@/lib/supabase/types';

export const categoryParams = () => CATEGORY_PAGES.map((c) => ({ slug: c.slug }));
const year = () => new Date().getFullYear();

export async function categoryMetadata(slug: string, lang: Lang): Promise<Metadata> {
  const cat = categoryBySlug(slug);
  if (!cat) return { title: lang === 'ar' ? 'غير موجود' : 'Not found', robots: { index: false } };
  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const list = products.filter((p) => cat.match(p, brands));
  const prices = list.map((p) => p.price).filter((x): x is number => !!x);
  const low = prices.length ? formatPrice(Math.min(...prices), lang) : null;
  const path = `/ac/${cat.slug}`;
  const title = `${categoryText(cat, lang).title} ${year()}`;
  const description =
    lang === 'ar'
      ? `${title}: ${list.length} موديل${low ? ` تبدأ من ${low}` : ''} عند ألفا إير، الموزع المعتمد. بضمان الوكيل، وتوصيل وتركيب في القاهرة الكبرى.`
      : `${title}: ${list.length} models${low ? ` from ${low}` : ''}. Authorized distributor, agent warranty, installation in Cairo.`;
  return {
    title,
    description,
    alternates: alternatesFor(path, lang),
    openGraph: { url: absoluteUrl(path, lang), title: `${title} | Alfa Air`, description, images: [OG_IMAGE] },
  };
}

/** Arabic guide that helps choose within a category. The blog has no English version. */
const GUIDES: Record<string, { href: string; label: string }> = {
  concealed: { href: '/blog/concealed-ac-villas-apartments', label: 'دليل التكييف الكونسيلد للفيلات والشقق' },
  '4-5-hp': { href: '/blog/ac-for-office-shop', label: 'تكييف المكتب أو المحل: كام حصان؟' },
};

export async function CategoryView({ slug, lang }: { slug: string; lang: Lang }) {
  const cat = categoryBySlug(slug);
  if (!cat) notFound();
  const ar = lang === 'ar';
  const t = categoryText(cat, lang);
  const money = (x: number) => formatPrice(x, lang);
  const name = (p: Product) => (ar ? p.name_ar : p.name_en) || p.name_ar;

  const [products, brands] = await Promise.all([getProducts(), getBrands()]);
  const list = products.filter((p) => cat.match(p, brands));
  const priced = list.filter((p) => p.price);
  const byPrice = [...priced].sort((a, b) => a.price! - b.price!);
  const cheapest = byPrice[0] ?? null;
  const priciest = byPrice.at(-1) ?? null;

  const low = (test: (p: Product) => boolean) => byPrice.find(test) ?? null;
  const combo = Boolean(cat.parents);
  const cold = combo ? low((p) => !p.hot && !p.inverter) : null;
  const hot = combo ? low((p) => p.hot && !p.inverter) : null;
  const inv = combo ? low((p) => !p.hot && p.inverter) : null;
  const room = combo ? ROOM_SIZES.find((r) => cat.parents!.includes(r.slug)) : undefined;
  const related = relatedCategories(cat);

  const faq: FaqItem[] = [
    cheapest && {
      q: ar ? `أرخص ${t.short === 'كونسيلد' ? 'تكييف كونسيلد' : t.short} سعره كام؟` : `What is the cheapest ${t.short} air conditioner?`,
      a: ar
        ? `أرخص موديل عندنا دلوقتي ${cheapest.name_ar} بسعر ${money(cheapest.price!)}${priciest && priciest.id !== cheapest.id ? `، والأغلى ${priciest.name_ar} بسعر ${money(priciest.price!)}` : ''}. الأسعار بتتحدّث باستمرار حسب السوق.`
        : `The cheapest one we have now is the ${name(cheapest)} at ${money(cheapest.price!)}${priciest && priciest.id !== cheapest.id ? `, and the most expensive is the ${name(priciest)} at ${money(priciest.price!)}` : ''}. Prices are updated with the market.`,
    },
    cold && hot && {
      q: ar ? `الفرق كام بين بارد فقط وبارد ساخن في ${t.short}؟` : `How much more does cool/heat cost than cool only in ${t.short}?`,
      a: ar
        ? `أرخص بارد فقط ${money(cold.price!)} وأرخص بارد ساخن ${money(hot.price!)}، يعني الفرق حوالي ${money(hot.price! - cold.price!)}. البارد ساخن بيستاهل لو هتستعمله تدفئة في الشتا.`
        : `Cool only starts at ${money(cold.price!)} and cool/heat at ${money(hot.price!)}, a difference of about ${money(hot.price! - cold.price!)}. Cool/heat is worth it if you will use it for heating in winter.`,
    },
    cold && inv && {
      q: ar ? `الإنفرتر أغلى بكام في ${t.short}؟` : `How much more is an inverter in ${t.short}?`,
      a: ar
        ? `أرخص إنفرتر بارد فقط ${inv.name_ar} بسعر ${money(inv.price!)}، يعني أغلى من العادي بحوالي ${money(inv.price! - cold.price!)}. الإنفرتر بيستاهل أكتر كل ما ساعات التشغيل زادت.`
        : `The cheapest cool-only inverter is the ${name(inv)} at ${money(inv.price!)}, about ${money(inv.price! - cold.price!)} more than fixed speed. The more hours you run it, the more the inverter pays off.`,
    },
    room && {
      q: ar ? `${room.hp} حصان بيكفي أوضة كام متر؟` : `What room size does ${room.hp} HP cover?`,
      a: ar
        ? `${room.from ? `من ${room.from} لحد` : 'لحد'} حوالي ${room.to} متر مربع في الظروف العادية. لو دور أخير أو شمس قوية بعد الضهر أو مطبخ مفتوح، خد القدرة اللي بعدها.`
        : `${room.from ? `From ${room.from} to` : 'Up to'} about ${room.to} m² in normal conditions. For a top floor, strong afternoon sun or an open kitchen, go one size up.`,
    },
    {
      q: ar ? 'الأسعار دي شاملة التركيب؟' : 'Do these prices include installation?',
      // Ducted units need a site visit first: the 700-2,000 range is for wall units only.
      a: cat.slug === 'concealed'
        ? ar
          ? 'السعر للجهاز. تركيب الكونسيلد ومجاري الهوا بيتسعّروا بعد المعاينة، وبنقولك التكلفة بالظبط قبل ما تأكد الطلب.'
          : 'Prices are for the unit. Concealed installation and ductwork are quoted after a site visit, and we tell you the exact figure before you confirm.'
        : ar
        ? 'السعر للجهاز. التوصيل والتركيب من 700 لـ 2,000 جنيه حسب القدرة والمكان، وبنقولك التكلفة بالظبط قبل ما تأكد الطلب.'
        : 'Prices are for the unit. Delivery and installation cost EGP 700 to 2,000 depending on capacity and location, and we tell you the exact figure before you confirm.',
    },
    {
      q: ar ? 'الأجهزة أصلية وعليها ضمان؟' : 'Are the units original and under warranty?',
      a: ar
        ? 'أيوه، ألفا إير موزع معتمد لكاريير وميديا، وكل الأجهزة جديدة بضمان الوكيل الرسمي.'
        : 'Yes. Alfa Air is an authorized Carrier and Midea distributor, and every unit is new with the official agent warranty.',
    },
  ].filter(Boolean) as FaqItem[];

  return (
    <main className="min-h-screen">
      <JsonLd data={itemListJsonLd(list, t.title, lang)} />
      <JsonLd data={faqJsonLd(faq)} />
      <Header />
      <div className="container mx-auto px-4 pb-4 pt-20 md:pt-28">
        <Crumbs items={[homeCrumb(lang), productsCrumb(lang), { name: t.short, path: `/ac/${cat.slug}` }]} lang={lang} />
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">{t.title} {year()}</h1>
        <p className="mb-5 max-w-3xl leading-relaxed text-slate-600">{t.intro}</p>
        <CategoryLinks lang={lang} current={cat.slug} light />
        {combo && byPrice.length > 0 && (
          <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-6">
            <h2 className="mb-3 text-lg font-extrabold text-slate-900 md:text-xl">{ar ? `${t.title} من الأرخص للأغلى` : `${t.short}: cheapest to most expensive`}</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm md:text-base">
                <thead className="bg-sky-50 text-slate-700">
                  <tr>
                    {(ar ? ['الموديل', 'النوع', 'السعر'] : ['Model', 'Type', 'Price']).map((h) => <th key={h} scope="col" className="p-2.5 text-start font-bold">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {byPrice.map((p) => (
                    <tr key={p.id}>
                      <th scope="row" className="p-2.5 text-start font-bold"><Link href={productPath(p)} className="text-sky-800 hover:underline">{seriesName(p, lang)}</Link></th>
                      <td className="p-2.5 text-slate-700">{p.hot ? (ar ? 'بارد ساخن' : 'Cool/heat') : ar ? 'بارد فقط' : 'Cool only'}{p.inverter ? (ar ? '، إنفرتر' : ', inverter') : ''}</td>
                      <td className="whitespace-nowrap p-2.5 font-bold text-slate-900">{money(p.price!)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        <ProductList initialProducts={forCards(list)} brands={brands} />
        {related.length > 0 && (
          <nav className="mt-8" aria-label={ar ? 'أسعار قريبة' : 'Related prices'}>
            <h2 className="mb-3 text-lg font-extrabold text-slate-900">{combo ? (ar ? 'قارن بأسعار تانية' : 'Compare with other prices') : ar ? 'أسعار بالتفصيل' : 'More detailed prices'}</h2>
            <ul className="flex flex-wrap gap-2">
              {related.map((c) => (
                <li key={c.slug}><Link href={`/ac/${c.slug}`} className="inline-block rounded-full border border-sky-200 bg-white px-4 py-2 text-sm font-bold text-sky-800 hover:bg-sky-50">{ar ? c.titleAr : c.shortEn}</Link></li>
              ))}
            </ul>
          </nav>
        )}
        <p className="mt-6 text-sm text-slate-600">
          <Link href="/prices" className="font-semibold text-sky-800 hover:underline">{ar ? 'كل أسعار التكييفات في جدول واحد' : 'Every price in one table'}</Link>
          {' · '}
          <Link href="/calculator" className="font-semibold text-sky-800 hover:underline">{ar ? 'احسب القدرة المناسبة لأوضتك' : 'Work out the right size for your room'}</Link>
          {ar && GUIDES[cat.slug] && (
            <>
              {' · '}
              <Link href={GUIDES[cat.slug].href} className="font-semibold text-sky-800 hover:underline">{GUIDES[cat.slug].label}</Link>
            </>
          )}
        </p>
        <div className="mt-10">
          <FaqSection items={faq} lang={lang} title={ar ? `أسئلة عن ${t.title}` : `Questions about ${t.short} air conditioners`} />
        </div>
      </div>
    </main>
  );
}
