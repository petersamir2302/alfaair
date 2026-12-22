import type { Metadata } from 'next';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import { HpCalculator, type CalcModel } from '@/components/HpCalculator';
import { formatHp, isConcealed, productPath, seriesName } from '@/lib/catalog';
import { getProducts } from '@/lib/data';
import { ROOM_SIZES } from '@/lib/rooms';
import { OG_IMAGE, SITE_URL } from '@/lib/site';
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo';
import type { FaqItem } from '@/lib/faq';

export const revalidate = 300;

const PATH = '/calculator';
const TITLE = 'حاسبة قدرة التكييف: كام حصان لأوضتك؟';
const DESCRIPTION =
  'اكتب مقاس الأوضة واعرف التكييف المناسب كام حصان، مع أسعار موديلات كاريير وميديا المناسبة. الحاسبة بتحسب الدور الأخير والشمس وعدد الأفراد.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: { url: `${SITE_URL}${PATH}`, title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const FAQ: FaqItem[] = [
  {
    q: 'أوضة 4×4 محتاجة تكييف كام حصان؟',
    a: 'أوضة 4×4 مساحتها 16 متر مربع، يعني 1.5 حصان في الظروف العادية. لو في دور أخير أو الشمس داخلة عليها بعد الضهر، خد 2.25 حصان.',
  },
  {
    q: 'أوضة 5×5 محتاجة تكييف كام حصان؟',
    a: 'أوضة 5×5 مساحتها 25 متر مربع، يعني 3 حصان.',
  },
  {
    q: 'لو أخدت قدرة أصغر من المطلوب يحصل إيه؟',
    a: 'التكييف هيفضل شغال على آخره ومش هيوصل للبرودة اللي عايزها، وفاتورة الكهربا هتعلى بدل ما تقل.',
  },
  {
    q: 'ولو أخدت قدرة أكبر من المطلوب؟',
    a: 'هتدفع فرق سعر من غير فايدة، والجهاز هيبرّد بسرعة ويفصل ويرجع كتير، وده بيسيب رطوبة في الجو.',
  },
  {
    q: 'القدرة بتفرق لو التكييف إنفرتر؟',
    a: 'لأ، القدرة المطلوبة واحدة. الإنفرتر بيهدّي سرعته بعد ما الأوضة تبرد، فبيوفّر كهربا أكتر مع التشغيل الطويل.',
  },
];

export default async function CalculatorPage() {
  const models: CalcModel[] = (await getProducts())
    .filter((p) => p.price && p.power_hp && !isConcealed(p) && (p.inventory ?? 1) > 0)
    .map((p) => ({
      id: p.id,
      name: `${seriesName(p)} ${formatHp(p.power_hp)} حصان ${p.hot ? 'بارد ساخن' : 'بارد فقط'}`,
      path: productPath(p),
      hp: Number(p.power_hp),
      hot: p.hot,
      inverter: p.inverter,
      price: p.price!,
    }));

  return (
    <main className="min-h-screen">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'حاسبة قدرة التكييف من ألفا إير',
          url: `${SITE_URL}${PATH}`,
          description: DESCRIPTION,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
          inLanguage: 'ar-EG',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'EGP' },
          publisher: { '@id': `${SITE_URL}/#business` },
        }}
      />
      <JsonLd data={faqJsonLd(FAQ)} />
      <JsonLd data={breadcrumbJsonLd([{ name: 'الرئيسية', path: '/' }, { name: 'حاسبة قدرة التكييف', path: PATH }])} />
      <Header />
      <div className="container mx-auto px-4 pb-10 pt-20 md:pt-28">
        <nav className="mb-3 text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-slate-900">الرئيسية</Link> <span className="mx-1">/</span>
          <span className="font-semibold text-slate-800">حاسبة قدرة التكييف</span>
        </nav>
        <h1 className="mb-2 text-2xl font-extrabold !leading-[1.35] text-slate-900 md:text-4xl">حاسبة قدرة التكييف: كام حصان لأوضتك؟</h1>
        <p className="mb-6 max-w-3xl leading-relaxed text-slate-700">
          اكتب طول وعرض الأوضة، وعلّم على الحاجات اللي بتسخّن المكان، وهتعرف القدرة المناسبة والموديلات بأسعارها الحالية.
        </p>

        <HpCalculator models={models} />

        <section className="my-10 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
          <h2 className="mb-3 text-xl font-extrabold text-slate-900 md:text-2xl">جدول القدرة حسب المساحة</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] text-right text-sm">
              <thead className="bg-sky-50 text-slate-700">
                <tr>
                  <th scope="col" className="p-2.5 font-bold">المساحة</th>
                  <th scope="col" className="p-2.5 font-bold">القدرة</th>
                  <th scope="col" className="p-2.5 font-bold">أمثلة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ROOM_SIZES.map((r) => (
                  <tr key={r.hp}>
                    <td className="p-2.5 text-slate-700">{r.from ? `من ${r.from} لحد حوالي ${r.to} متر` : `لحد حوالي ${r.to} متر`}</td>
                    <th scope="row" className="whitespace-nowrap p-2.5">
                      <Link href={`/ac/${r.slug}`} className="font-bold text-sky-800 hover:underline">{formatHp(r.hp)} حصان</Link>
                    </th>
                    <td className="p-2.5 text-slate-600">{r.exampleAr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
            الأرقام دي لسقف حوالي 3 متر وشبابيك عادية. الحاسبة بتزوّد درجة واحدة لو المكان دور أخير، أو الشمس داخلة عليه، أو فيه إزاز كبير أو مطبخ مفتوح أو ناس كتير أو سقف عالي. الشرح كامل في{' '}
            <Link href="/blog/ac-size-for-room-area" className="font-semibold text-sky-800 hover:underline">دليل اختيار قدرة التكييف</Link>، والأسعار كلها في{' '}
            <Link href="/prices" className="font-semibold text-sky-800 hover:underline">جدول أسعار التكييفات</Link>.
          </p>
        </section>

        <FaqSection items={FAQ} title="أسئلة عن قدرة التكييف" />
      </div>
    </main>
  );
}
