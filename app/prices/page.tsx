import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { formatHp, formatPrice, isConcealed, productPath, seriesName, brandKey } from '@/lib/catalog';
import { catalogUpdatedAt, getBrands, getProducts } from '@/lib/data';
import { roomSizeFor } from '@/lib/rooms';
import { BUSINESS, OG_IMAGE, SITE_URL, whatsappLink } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd, itemListJsonLd } from '@/lib/seo';
import type { FaqItem } from '@/lib/faq';
import type { Product } from '@/lib/supabase/types';

export const revalidate = 300;

const PATH = '/prices';
const monthYear = (d: Date) => d.toLocaleDateString('ar-EG-u-nu-latn', { month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' });
const fullDate = (d: Date) => d.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' });

const cheapest = (list: Product[]) => (list.length ? list.reduce((a, b) => (a.price! <= b.price! ? a : b)) : null);

export async function generateMetadata(): Promise<Metadata> {
  const products = (await getProducts()).filter((p) => p.price);
  const low = cheapest(products);
  const title = `أسعار التكييفات اليوم في مصر (${monthYear(new Date())})`;
  const description = `جدول أسعار ${products.length} تكييف كاريير وميديا في مصر من 1.5 لحد 7.5 حصان${
    low ? `، تبدأ من ${formatPrice(low.price!)}` : ''
  }. بارد وبارد ساخن وإنفرتر وكونسيلد بضمان الوكيل.`;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}${PATH}` },
    openGraph: { url: `${SITE_URL}${PATH}`, title, description, images: [OG_IMAGE] },
  };
}

interface Row {
  key: string;
  series: string;
  hot: boolean;
  inverter: boolean;
  cells: Map<number, Product>;
}

function toRows(list: Product[]): Row[] {
  const rows = new Map<string, Row>();
  for (const p of list) {
    const key = `${seriesName(p)}|${p.hot}`;
    if (!rows.has(key)) rows.set(key, { key, series: seriesName(p), hot: p.hot, inverter: p.inverter, cells: new Map() });
    rows.get(key)!.cells.set(Number(p.power_hp), p);
  }
  return [...rows.values()].sort(
    (a, b) => Number(a.inverter) - Number(b.inverter) || a.series.localeCompare(b.series, 'ar') || Number(a.hot) - Number(b.hot)
  );
}

function PriceTable({ id, title, note, list }: { id: string; title: string; note?: string; list: Product[] }) {
  if (!list.length) return null;
  const rows = toRows(list);
  const hps = [...new Set(list.map((p) => Number(p.power_hp)))].sort((a, b) => a - b);
  return (
    <section id={id} className="mb-10 scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:scroll-mt-32 md:p-8">
      <h2 className="mb-2 text-xl font-extrabold text-slate-900 md:text-2xl">{title}</h2>
      {note && <p className="mb-4 max-w-3xl leading-relaxed text-slate-600">{note}</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <caption className="sr-only">{title} بالجنيه المصري</caption>
          <thead className="bg-sky-50 text-slate-700">
            <tr>
              <th scope="col" className="sticky right-0 bg-sky-50 p-2.5 font-bold">الموديل</th>
              {hps.map((h) => (
                <th scope="col" key={h} className="whitespace-nowrap p-2.5 font-bold">{formatHp(h)} حصان</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.key}>
                <th scope="row" className="sticky right-0 min-w-[7.5rem] bg-white p-2.5 font-bold text-slate-900">
                  {r.series}
                  <span className="block text-xs font-normal text-slate-500">{r.hot ? 'بارد ساخن' : 'بارد فقط'}</span>
                </th>
                {hps.map((h) => {
                  const p = r.cells.get(h);
                  return (
                    <td key={h} className="whitespace-nowrap p-2.5">
                      {p?.price ? (
                        <Link href={productPath(p)} className="font-semibold text-sky-800 hover:underline">{formatPrice(p.price)}</Link>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function PricesPage() {
  const [all, brands] = await Promise.all([getProducts(), getBrands()]);
  const products = all.filter((p) => p.price);
  const split = products.filter((p) => !isConcealed(p));
  const updated = catalogUpdatedAt(products);

  const summary = [1.5, 2.25, 3, 4, 5]
    .map((hp) => {
      const list = split.filter((p) => Number(p.power_hp) === hp);
      return { hp, cold: cheapest(list.filter((p) => !p.hot)), hot: cheapest(list.filter((p) => p.hot)), inverter: cheapest(list.filter((p) => p.inverter)) };
    })
    .filter((s) => s.cold || s.hot);

  const carrier15 = cheapest(split.filter((p) => Number(p.power_hp) === 1.5 && brandKey(p, brands) === 'carrier'));
  const midea15 = cheapest(split.filter((p) => Number(p.power_hp) === 1.5 && brandKey(p, brands) === 'midea'));
  const lowInverter = cheapest(split.filter((p) => p.inverter));
  const lowConcealed = cheapest(products.filter(isConcealed));

  const faq: FaqItem[] = [
    carrier15 &&
      midea15 && {
        q: 'تكييف 1.5 حصان بكام النهارده؟',
        a: `عند ألفا إير، أرخص تكييف ميديا 1.5 حصان هو ${midea15.name_ar} بسعر ${formatPrice(midea15.price!)}، وأرخص كاريير 1.5 حصان هو ${carrier15.name_ar} بسعر ${formatPrice(carrier15.price!)}.`,
      },
    lowInverter && {
      q: 'أرخص تكييف إنفرتر بكام؟',
      a: `أرخص إنفرتر عندنا ${lowInverter.name_ar} بسعر ${formatPrice(lowInverter.price!)}.`,
    },
    lowConcealed && {
      q: 'التكييف الكونسيلد (المخفي في السقف) بيبدأ من كام؟',
      a: `بيبدأ من ${formatPrice(lowConcealed.price!)} لـ ${lowConcealed.name_ar}. ده سعر الجهاز، وتركيب الكونسيلد ومجاري الهوا بيتحددوا بعد المعاينة.`,
    },
    {
      q: 'الأسعار دي شاملة التركيب؟',
      a: 'لأ، السعر للجهاز. التوصيل والتركيب من 700 لـ 2,000 جنيه حسب القدرة والمكان، وبنقولك الرقم بالظبط قبل ما تأكد الطلب.',
    },
    {
      q: 'الأسعار بتتغيّر كل قد إيه؟',
      a: `مفيش ميعاد ثابت، بتتغيّر مع أسعار الوكيل والسوق. الجدول ده بيتقري من نفس قايمة أسعارنا، فلما سعر يتغيّر بيتغيّر هنا كمان.${updated ? ` آخر تحديث كان ${fullDate(updated)}.` : ''}`,
    },
  ].filter(Boolean) as FaqItem[];

  return (
    <main className="min-h-screen">
      <JsonLd data={itemListJsonLd(products, 'أسعار التكييفات في مصر - ألفا إير')} />
      <JsonLd data={faqJsonLd(faq)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          url: `${SITE_URL}${PATH}`,
          name: 'أسعار التكييفات اليوم في مصر',
          inLanguage: 'ar-EG',
          ...(updated ? { dateModified: updated.toISOString() } : {}),
          publisher: { '@id': `${SITE_URL}/#business` },
        }}
      />
      <JsonLd data={breadcrumbJsonLd([{ name: 'الرئيسية', path: '/' }, { name: 'أسعار التكييفات', path: PATH }])} />
      <Header />
      <div className="container mx-auto px-4 pb-10 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <span className="font-semibold text-slate-800">أسعار التكييفات</span>
        </nav>
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">أسعار التكييفات اليوم في مصر</h1>
        {updated && (
          <p className="mb-4 text-sm text-slate-500">
            آخر تحديث للأسعار: <time dateTime={updated.toISOString().slice(0, 10)}>{fullDate(updated)}</time>
          </p>
        )}
        <p className="mb-6 max-w-3xl leading-relaxed text-slate-700">
          دي أسعار {products.length} تكييف كاريير وميديا عند ألفا إير، الموزع المعتمد للماركتين في مصر. كل الأجهزة جديدة بضمان الوكيل، والسعر للجهاز من غير التركيب. دوس على أي سعر تفتح صفحة الموديل.
        </p>

        <section className="mb-10 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
          <h2 className="mb-3 text-xl font-extrabold text-slate-900 md:text-2xl">أقل سعر لكل قدرة</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead className="bg-sky-50 text-slate-700">
                <tr>
                  <th scope="col" className="p-2.5 font-bold">القدرة</th>
                  <th scope="col" className="p-2.5 font-bold">بارد فقط من</th>
                  <th scope="col" className="p-2.5 font-bold">بارد ساخن من</th>
                  <th scope="col" className="p-2.5 font-bold">إنفرتر من</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.map((s) => {
                  const room = roomSizeFor((s.cold ?? s.hot)!);
                  return (
                    <tr key={s.hp}>
                      <th scope="row" className="p-1.5 font-bold sm:p-2.5">
                        {room ? <Link href={`/ac/${room.slug}`} className="text-sky-800 hover:underline">{formatHp(s.hp)} حصان</Link> : `${formatHp(s.hp)} حصان`}
                        {room && <span className="block text-xs font-normal text-slate-500">لحد حوالي {room.to} متر</span>}
                      </th>
                      {[s.cold, s.hot, s.inverter].map((p, i) => (
                        <td key={i} className="p-1.5 sm:p-2.5">
                          {p ? (
                            <Link href={productPath(p)} className="group block">
                              <span className="block whitespace-nowrap font-bold text-slate-900 group-hover:underline">{formatPrice(p.price!)}</span>
                              <span className="block text-xs text-slate-500">{seriesName(p)}</span>
                            </Link>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-slate-600">
            مش عارف القدرة المناسبة؟ <Link href="/calculator" className="font-semibold text-sky-800 hover:underline">احسبها في نص دقيقة</Link>.
          </p>
        </section>

        <PriceTable
          id="carrier"
          title="أسعار تكييفات كاريير"
          note="أوبتيماكس برو وإكس كول عادي، وإكس كول إنفرتر وأوبتيماكس إنفرتر للي بيشغّل التكييف ساعات طويلة."
          list={split.filter((p) => brandKey(p, brands) === 'carrier')}
        />
        <PriceTable
          id="midea"
          title="أسعار تكييفات ميديا"
          note="ميشن برو وإكستريم برو عادي، وAI إيكو ماستر وميشن إنفرتر."
          list={split.filter((p) => brandKey(p, brands) === 'midea')}
        />
        <PriceTable
          id="concealed"
          title="أسعار التكييف الكونسيلد (المخفي في السقف)"
          note="للفيلات والشقق الكبيرة والمكاتب. السعر للجهاز، والتركيب ومجاري الهوا بيتحددوا بعد المعاينة."
          list={products.filter(isConcealed)}
        />

        <div className="mb-10 rounded-3xl bg-gradient-to-l from-[#12355c] to-[#1f5f99] p-6 text-center text-white">
          <p className="mb-4 text-lg font-bold">عايز سعر الجهاز بالتوصيل والتركيب لحد عندك؟</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={whatsappLink('السلام عليكم، عايز سعر تكييف بالتوصيل والتركيب. القدرة: ... المنطقة: ...')} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#25D366] px-5 py-3 font-bold">
              اسأل على واتساب
            </a>
            <a href={`tel:${BUSINESS.phone}`} className="rounded-xl bg-white px-5 py-3 font-bold text-[#12355c]" dir="ltr">{BUSINESS.phoneDisplay}</a>
          </div>
        </div>

        <FaqSection items={faq} title="أسئلة عن أسعار التكييفات" />
      </div>
    </main>
  );
}
