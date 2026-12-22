import type { Metadata } from 'next';
import Link from '@/components/LocalLink';
import { Header } from '@/components/Header';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { Crumbs, homeCrumb } from './Crumbs';
import { formatHp, formatPrice, isConcealed, productPath, seriesName, brandKey } from '@/lib/catalog';
import { catalogUpdatedAt, getBrands, getProducts } from '@/lib/data';
import { roomSizeFor } from '@/lib/rooms';
import { BUSINESS, OG_IMAGE, SITE_URL, whatsappLink } from '@/lib/site';
import { absoluteUrl, alternatesFor, type Lang } from '@/lib/locale';
import { JsonLd, itemListJsonLd } from '@/lib/seo';
import type { FaqItem } from '@/lib/faq';
import type { Product } from '@/lib/supabase/types';

const PATH = '/prices';
const locale = (lang: Lang) => (lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB');
const monthYear = (d: Date, lang: Lang) => d.toLocaleDateString(locale(lang), { month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' });
const fullDate = (d: Date, lang: Lang) => d.toLocaleDateString(locale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' });

const cheapest = (list: Product[]) => (list.length ? list.reduce((a, b) => (a.price! <= b.price! ? a : b)) : null);

export async function pricesMetadata(lang: Lang): Promise<Metadata> {
  const products = (await getProducts()).filter((p) => p.price);
  const low = cheapest(products);
  const from = low ? formatPrice(low.price!, lang) : null;
  const when = monthYear(new Date(), lang);
  const title = lang === 'ar' ? `أسعار التكييفات اليوم في مصر (${when})` : `Air Conditioner Prices in Egypt Today (${when})`;
  const description =
    lang === 'ar'
      ? `جدول أسعار ${products.length} تكييف كاريير وميديا في مصر من 1.5 لحد 7.5 حصان${from ? `، تبدأ من ${from}` : ''}. بارد وبارد ساخن وإنفرتر وكونسيلد بضمان الوكيل.`
      : `Price table of ${products.length} Carrier and Midea air conditioners in Egypt, 1.5 to 7.5 HP${from ? `, from ${from}` : ''}. Cool only, cool/heat, inverter and concealed.`;
  return {
    title,
    description,
    alternates: alternatesFor(PATH, lang),
    openGraph: { url: absoluteUrl(PATH, lang), title, description, images: [OG_IMAGE] },
  };
}

interface Row {
  key: string;
  series: string;
  hot: boolean;
  inverter: boolean;
  cells: Map<number, Product>;
}

function toRows(list: Product[], lang: Lang): Row[] {
  const rows = new Map<string, Row>();
  for (const p of list) {
    const key = `${seriesName(p)}|${p.hot}`;
    if (!rows.has(key)) rows.set(key, { key, series: seriesName(p, lang), hot: p.hot, inverter: p.inverter, cells: new Map() });
    rows.get(key)!.cells.set(Number(p.power_hp), p);
  }
  return [...rows.values()].sort(
    (a, b) => Number(a.inverter) - Number(b.inverter) || a.series.localeCompare(b.series, lang) || Number(a.hot) - Number(b.hot)
  );
}

function PriceTable({ id, title, note, list, lang }: { id: string; title: string; note?: string; list: Product[]; lang: Lang }) {
  if (!list.length) return null;
  const ar = lang === 'ar';
  const rows = toRows(list, lang);
  const hps = [...new Set(list.map((p) => Number(p.power_hp)))].sort((a, b) => a - b);
  return (
    <section id={id} className="mb-10 scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:scroll-mt-32 md:p-8">
      <h2 className="mb-2 text-xl font-extrabold text-slate-900 md:text-2xl">{title}</h2>
      {note && <p className="mb-4 max-w-3xl leading-relaxed text-slate-600">{note}</p>}
      <div className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <caption className="sr-only">{title} {ar ? 'بالجنيه المصري' : 'in Egyptian pounds'}</caption>
          <thead className="bg-sky-50 text-slate-700">
            <tr>
              <th scope="col" className="sticky start-0 bg-sky-50 p-2.5 text-start font-bold">{ar ? 'الموديل' : 'Model'}</th>
              {hps.map((h) => (
                <th scope="col" key={h} className="whitespace-nowrap p-2.5 text-start font-bold">{formatHp(h)} {ar ? 'حصان' : 'HP'}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((r) => (
              <tr key={r.key}>
                <th scope="row" className="sticky start-0 min-w-[7.5rem] bg-white p-2.5 text-start font-bold text-slate-900">
                  {r.series}
                  <span className="block text-xs font-normal text-slate-500">{r.hot ? (ar ? 'بارد ساخن' : 'Cool/heat') : ar ? 'بارد فقط' : 'Cool only'}</span>
                </th>
                {hps.map((h) => {
                  const p = r.cells.get(h);
                  return (
                    <td key={h} className="whitespace-nowrap p-2.5">
                      {p?.price ? (
                        <Link href={productPath(p)} className="font-semibold text-sky-800 hover:underline">{formatPrice(p.price, lang)}</Link>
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

export async function PricesView({ lang }: { lang: Lang }) {
  const ar = lang === 'ar';
  const money = (x: number) => formatPrice(x, lang);
  const name = (p: Product) => (ar ? p.name_ar : p.name_en) || p.name_ar;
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
        q: ar ? 'تكييف 1.5 حصان بكام النهارده؟' : 'How much is a 1.5 HP air conditioner in Egypt today?',
        a: ar
          ? `عند ألفا إير، أرخص تكييف ميديا 1.5 حصان هو ${name(midea15)} بسعر ${money(midea15.price!)}، وأرخص كاريير 1.5 حصان هو ${name(carrier15)} بسعر ${money(carrier15.price!)}.`
          : `At Alfa Air, the cheapest Midea 1.5 HP is the ${name(midea15)} at ${money(midea15.price!)}, and the cheapest Carrier 1.5 HP is the ${name(carrier15)} at ${money(carrier15.price!)}.`,
      },
    lowInverter && {
      q: ar ? 'أرخص تكييف إنفرتر بكام؟' : 'What is the cheapest inverter air conditioner?',
      a: ar ? `أرخص إنفرتر عندنا ${name(lowInverter)} بسعر ${money(lowInverter.price!)}.` : `Our cheapest inverter is the ${name(lowInverter)} at ${money(lowInverter.price!)}.`,
    },
    lowConcealed && {
      q: ar ? 'التكييف الكونسيلد (المخفي في السقف) بيبدأ من كام؟' : 'Where do concealed (ducted) prices start?',
      a: ar
        ? `بيبدأ من ${money(lowConcealed.price!)} لـ ${name(lowConcealed)}. ده سعر الجهاز، وتركيب الكونسيلد ومجاري الهوا بيتحددوا بعد المعاينة.`
        : `They start at ${money(lowConcealed.price!)} for the ${name(lowConcealed)}. That is the unit price; installation and ductwork are quoted after a site visit.`,
    },
    {
      q: ar ? 'الأسعار دي شاملة التركيب؟' : 'Do these prices include installation?',
      a: ar
        ? 'لأ، السعر للجهاز. التوصيل والتركيب من 700 لـ 2,000 جنيه حسب القدرة والمكان، وبنقولك الرقم بالظبط قبل ما تأكد الطلب.'
        : 'No, prices are for the unit. Delivery and installation cost EGP 700 to 2,000 depending on capacity and location, and we tell you the exact figure before you confirm.',
    },
    {
      q: ar ? 'الأسعار بتتغيّر كل قد إيه؟' : 'How often do prices change?',
      a: ar
        ? `مفيش ميعاد ثابت، بتتغيّر مع أسعار الوكيل والسوق. الجدول ده بيتقري من نفس قايمة أسعارنا، فلما سعر يتغيّر بيتغيّر هنا كمان.${updated ? ` آخر تحديث كان ${fullDate(updated, lang)}.` : ''}`
        : `There is no fixed schedule; they move with the agent’s prices and the market. This table reads from our own price list, so a change there shows here too.${updated ? ` The last update was on ${fullDate(updated, lang)}.` : ''}`,
    },
  ].filter(Boolean) as FaqItem[];

  const heading = ar ? 'أسعار التكييفات اليوم في مصر' : 'Air conditioner prices in Egypt today';
  const th = 'p-2.5 text-start font-bold';

  return (
    <main className="min-h-screen">
      <JsonLd data={itemListJsonLd(products, ar ? 'أسعار التكييفات في مصر - ألفا إير' : 'Air conditioner prices in Egypt - Alfa Air', lang)} />
      <JsonLd data={faqJsonLd(faq)} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          url: absoluteUrl(PATH, lang),
          name: heading,
          inLanguage: ar ? 'ar-EG' : 'en-EG',
          ...(updated ? { dateModified: updated.toISOString() } : {}),
          publisher: { '@id': `${SITE_URL}/#business` },
        }}
      />
      <Header />
      <div className="container mx-auto px-4 pb-10 pt-20 md:pt-28">
        <Crumbs items={[homeCrumb(lang), { name: ar ? 'أسعار التكييفات' : 'Prices', path: PATH }]} lang={lang} />
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">{heading}</h1>
        {updated && (
          <p className="mb-4 text-sm text-slate-500">
            {ar ? 'آخر تحديث للأسعار: ' : 'Prices last updated: '}<time dateTime={updated.toISOString().slice(0, 10)}>{fullDate(updated, lang)}</time>
          </p>
        )}
        <p className="mb-6 max-w-3xl leading-relaxed text-slate-700">
          {ar
            ? `دي أسعار ${products.length} تكييف كاريير وميديا عند ألفا إير، الموزع المعتمد للماركتين في مصر. كل الأجهزة جديدة بضمان الوكيل، والسعر للجهاز من غير التركيب. دوس على أي سعر تفتح صفحة الموديل.`
            : `These are the prices of ${products.length} Carrier and Midea air conditioners at Alfa Air, an authorized distributor of both brands in Egypt. Every unit is new with the agent warranty, and prices exclude installation. Press any price to open the model’s page.`}
        </p>

        <section className="mb-10 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
          <h2 className="mb-3 text-xl font-extrabold text-slate-900 md:text-2xl">{ar ? 'أقل سعر لكل قدرة' : 'Lowest price per capacity'}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-sky-50 text-slate-700">
                <tr>
                  {(ar ? ['القدرة', 'بارد فقط من', 'بارد ساخن من', 'إنفرتر من'] : ['Capacity', 'Cool only from', 'Cool/heat from', 'Inverter from']).map((h) => <th key={h} scope="col" className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.map((s) => {
                  const room = roomSizeFor((s.cold ?? s.hot)!);
                  const label = `${formatHp(s.hp)} ${ar ? 'حصان' : 'HP'}`;
                  return (
                    <tr key={s.hp}>
                      <th scope="row" className="p-1.5 text-start font-bold sm:p-2.5">
                        {room ? <Link href={`/ac/${room.slug}`} className="text-sky-800 hover:underline">{label}</Link> : label}
                        {room && <span className="block text-xs font-normal text-slate-500">{ar ? `لحد حوالي ${room.to} متر` : `up to ~${room.to} m²`}</span>}
                      </th>
                      {[s.cold, s.hot, s.inverter].map((p, i) => (
                        <td key={i} className="p-1.5 sm:p-2.5">
                          {p ? (
                            <Link href={productPath(p)} className="group block">
                              <span className="block whitespace-nowrap font-bold text-slate-900 group-hover:underline">{money(p.price!)}</span>
                              <span className="block text-xs text-slate-500">{seriesName(p, lang)}</span>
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
            {ar ? 'مش عارف القدرة المناسبة؟ ' : 'Not sure which size you need? '}
            <Link href="/calculator" className="font-semibold text-sky-800 hover:underline">{ar ? 'احسبها في نص دقيقة' : 'Work it out in half a minute'}</Link>.
          </p>
        </section>

        <PriceTable
          lang={lang}
          id="carrier"
          title={ar ? 'أسعار تكييفات كاريير' : 'Carrier prices'}
          note={ar ? 'أوبتيماكس برو وإكس كول عادي، وإكس كول إنفرتر وأوبتيماكس إنفرتر للي بيشغّل التكييف ساعات طويلة.' : 'Optimax Pro and XCOOL are fixed speed. XCOOL Inverter and Optimax Inverter suit long daily use.'}
          list={split.filter((p) => brandKey(p, brands) === 'carrier')}
        />
        <PriceTable
          lang={lang}
          id="midea"
          title={ar ? 'أسعار تكييفات ميديا' : 'Midea prices'}
          note={ar ? 'ميشن برو وإكستريم برو عادي، وAI إيكو ماستر وميشن إنفرتر.' : 'Mission Pro and Xtream Pro are fixed speed. AI EcoMaster and Mission Inverter are inverters.'}
          list={split.filter((p) => brandKey(p, brands) === 'midea')}
        />
        <PriceTable
          lang={lang}
          id="concealed"
          title={ar ? 'أسعار التكييف الكونسيلد (المخفي في السقف)' : 'Concealed (ducted) prices'}
          note={ar ? 'للفيلات والشقق الكبيرة والمكاتب. السعر للجهاز، والتركيب ومجاري الهوا بيتحددوا بعد المعاينة.' : 'For villas, large flats and offices. Prices are for the unit; installation and ductwork are quoted after a site visit.'}
          list={products.filter(isConcealed)}
        />

        <div className="mb-10 rounded-3xl bg-gradient-to-l from-[#12355c] to-[#1f5f99] p-6 text-center text-white">
          <p className="mb-4 text-lg font-bold">{ar ? 'عايز سعر الجهاز بالتوصيل والتركيب لحد عندك؟' : 'Want the price delivered and installed at your place?'}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href={whatsappLink(ar ? 'السلام عليكم، عايز سعر تكييف بالتوصيل والتركيب. القدرة: ... المنطقة: ...' : 'Hello, I would like a price with delivery and installation. Capacity: ... Area: ...')} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-[#25D366] px-5 py-3 font-bold">
              {ar ? 'اسأل على واتساب' : 'Ask on WhatsApp'}
            </a>
            <a href={`tel:${BUSINESS.phone}`} className="rounded-xl bg-white px-5 py-3 font-bold text-[#12355c]" dir="ltr">{BUSINESS.phoneDisplay}</a>
          </div>
        </div>

        <FaqSection items={faq} lang={lang} title={ar ? 'أسئلة عن أسعار التكييفات' : 'Questions about prices'} />
      </div>
    </main>
  );
}
