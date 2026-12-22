import type { Metadata } from 'next';
import Link from '@/components/LocalLink';
import { Header } from '@/components/Header';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { HpCalculator, type CalcModel } from '@/components/HpCalculator';
import { Crumbs, homeCrumb } from './Crumbs';
import { formatHp, isConcealed, productPath, seriesName } from '@/lib/catalog';
import { getProducts } from '@/lib/data';
import { ROOM_SIZES } from '@/lib/rooms';
import { OG_IMAGE, SITE_URL } from '@/lib/site';
import { absoluteUrl, alternatesFor, type Lang } from '@/lib/locale';
import { JsonLd } from '@/lib/seo';
import type { FaqItem } from '@/lib/faq';

const PATH = '/calculator';
const TEXT = {
  ar: {
    title: 'حاسبة قدرة التكييف: كام حصان لأوضتك؟',
    description: 'اكتب مقاس الأوضة واعرف التكييف المناسب كام حصان، مع أسعار موديلات كاريير وميديا المناسبة. الحاسبة بتحسب الدور الأخير والشمس وعدد الأفراد.',
    crumb: 'حاسبة قدرة التكييف',
    app: 'حاسبة قدرة التكييف من ألفا إير',
    intro: 'اكتب طول وعرض الأوضة، وعلّم على الحاجات اللي بتسخّن المكان، وهتعرف القدرة المناسبة والموديلات بأسعارها الحالية.',
  },
  en: {
    title: 'AC Size Calculator: How Much Horsepower Do You Need?',
    description: 'Enter your room size to see how much horsepower you need, with prices of matching Carrier and Midea models. It accounts for top floors, sun and people.',
    crumb: 'Size calculator',
    app: 'Alfa Air AC size calculator',
    intro: 'Enter the room’s length and width, tick what heats the space, and see the right capacity with matching models at today’s prices.',
  },
};

const FAQ: Record<Lang, FaqItem[]> = {
  ar: [
    { q: 'أوضة 4×4 محتاجة تكييف كام حصان؟', a: 'أوضة 4×4 مساحتها 16 متر مربع، يعني 1.5 حصان في الظروف العادية. لو في دور أخير أو الشمس داخلة عليها بعد الضهر، خد 2.25 حصان.' },
    { q: 'أوضة 5×5 محتاجة تكييف كام حصان؟', a: 'أوضة 5×5 مساحتها 25 متر مربع، يعني 3 حصان.' },
    { q: 'لو أخدت قدرة أصغر من المطلوب يحصل إيه؟', a: 'التكييف هيفضل شغال على آخره ومش هيوصل للبرودة اللي عايزها، وفاتورة الكهربا هتعلى بدل ما تقل.' },
    { q: 'ولو أخدت قدرة أكبر من المطلوب؟', a: 'هتدفع فرق سعر من غير فايدة، والجهاز هيبرّد بسرعة ويفصل ويرجع كتير، وده بيسيب رطوبة في الجو.' },
    { q: 'القدرة بتفرق لو التكييف إنفرتر؟', a: 'لأ، القدرة المطلوبة واحدة. الإنفرتر بيهدّي سرعته بعد ما الأوضة تبرد، فبيوفّر كهربا أكتر مع التشغيل الطويل.' },
  ],
  en: [
    { q: 'What size AC does a 4×4 m room need?', a: 'A 4×4 m room is 16 m², so 1.5 HP in normal conditions. On a top floor or with afternoon sun, take 2.25 HP.' },
    { q: 'What size AC does a 5×5 m room need?', a: 'A 5×5 m room is 25 m², so 3 HP.' },
    { q: 'What happens if the unit is too small?', a: 'It runs at full power without reaching the temperature you want, and your electricity bill goes up instead of down.' },
    { q: 'And if it is too big?', a: 'You pay more for nothing, and the unit cools quickly then switches off and on often, which leaves the air humid.' },
    { q: 'Does an inverter need a different size?', a: 'No, the capacity is the same. An inverter slows down once the room is cool, so it saves more electricity the longer it runs.' },
  ],
};

export function calculatorMetadata(lang: Lang): Metadata {
  const { title, description } = TEXT[lang];
  return {
    title,
    description,
    alternates: alternatesFor(PATH, lang),
    openGraph: { url: absoluteUrl(PATH, lang), title, description, images: [OG_IMAGE] },
  };
}

export async function CalculatorView({ lang }: { lang: Lang }) {
  const ar = lang === 'ar';
  const t = TEXT[lang];
  const models: CalcModel[] = (await getProducts())
    .filter((p) => p.price && p.power_hp && !isConcealed(p) && (p.inventory ?? 1) > 0)
    .map((p) => ({
      id: p.id,
      name: ar
        ? `${seriesName(p)} ${formatHp(p.power_hp)} حصان ${p.hot ? 'بارد ساخن' : 'بارد فقط'}`
        : `${seriesName(p, 'en')} ${formatHp(p.power_hp)} HP, ${p.hot ? 'cool/heat' : 'cool only'}`,
      path: productPath(p),
      hp: Number(p.power_hp),
      hot: p.hot,
      inverter: p.inverter,
      price: p.price!,
    }));
  const a = 'font-semibold text-sky-800 hover:underline';

  return (
    <main className="min-h-screen">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: t.app,
          url: absoluteUrl(PATH, lang),
          description: t.description,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          inLanguage: ar ? 'ar-EG' : 'en-EG',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'EGP' },
          publisher: { '@id': `${SITE_URL}/#business` },
        }}
      />
      <JsonLd data={faqJsonLd(FAQ[lang])} />
      <Header />
      <div className="container mx-auto px-4 pb-10 pt-20 md:pt-28">
        <Crumbs items={[homeCrumb(lang), { name: t.crumb, path: PATH }]} lang={lang} />
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">{t.title}</h1>
        <p className="mb-6 max-w-3xl leading-relaxed text-slate-700">{t.intro}</p>

        <HpCalculator models={models} />

        <section className="my-10 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
          <h2 className="mb-3 text-xl font-extrabold text-slate-900 md:text-2xl">{ar ? 'جدول القدرة حسب المساحة' : 'Capacity by room size'}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] text-start text-sm">
              <thead className="bg-sky-50 text-slate-700">
                <tr>
                  {(ar ? ['المساحة', 'القدرة', 'أمثلة'] : ['Room size', 'Capacity', 'Examples']).map((h) => <th key={h} scope="col" className="p-2.5 text-start font-bold">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ROOM_SIZES.map((r) => (
                  <tr key={r.hp}>
                    <td className="p-2.5 text-slate-700">
                      {ar ? (r.from ? `من ${r.from} لحد حوالي ${r.to} متر` : `لحد حوالي ${r.to} متر`) : r.from ? `${r.from} to about ${r.to} m²` : `Up to about ${r.to} m²`}
                    </td>
                    <th scope="row" className="whitespace-nowrap p-2.5 text-start">
                      <Link href={`/ac/${r.slug}`} className="font-bold text-sky-800 hover:underline">{formatHp(r.hp)} {ar ? 'حصان' : 'HP'}</Link>
                    </th>
                    <td className="p-2.5 text-slate-600">{ar ? r.exampleAr : r.exampleEn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {ar ? (
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
              الأرقام دي لسقف حوالي 3 متر وشبابيك عادية. الحاسبة بتزوّد درجة واحدة لو المكان دور أخير، أو الشمس داخلة عليه، أو فيه إزاز كبير أو مطبخ مفتوح أو ناس كتير أو سقف عالي. الشرح كامل في{' '}
              <Link href="/blog/ac-size-for-room-area" className={a}>دليل اختيار قدرة التكييف</Link>، والأسعار كلها في{' '}
              <Link href="/prices" className={a}>جدول أسعار التكييفات</Link>.
            </p>
          ) : (
            <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
              These figures assume a ceiling of about 3 m and normal windows. The calculator goes up one size for a top floor, afternoon sun, large glass, an open kitchen, many people or a high ceiling. See every price in the{' '}
              <Link href="/prices" className={a}>price table</Link>.
            </p>
          )}
        </section>

        <FaqSection items={FAQ[lang]} lang={lang} title={ar ? 'أسئلة عن قدرة التكييف' : 'Questions about AC size'} />
      </div>
    </main>
  );
}
