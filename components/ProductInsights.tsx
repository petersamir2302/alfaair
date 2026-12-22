import Link from 'next/link';
import type { Brand, Product } from '@/lib/supabase/types';
import { brandName, formatHp, formatPrice, isConcealed, productPath, seriesName } from '@/lib/catalog';
import { roomSizeFor } from '@/lib/rooms';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import type { FaqItem } from '@/lib/faq';
import { JsonLd } from '@/lib/seo';

const inStock = (p: Product) => p.inventory === null || p.inventory === undefined || p.inventory > 0;
const typeLabel = (p: Product) => (p.inverter ? 'إنفرتر' : 'عادي');

/**
 * Server-rendered section under the product: who it fits, how its price compares with the
 * other models of the same capacity, and short answers. Everything comes from the live
 * catalogue, so it never goes stale and every page says something of its own.
 */
export function ProductInsights({ product, products, brands }: { product: Product; products: Product[]; brands: Brand[] }) {
  const hp = formatHp(product.power_hp);
  const concealed = isConcealed(product);
  const room = roomSizeFor(product);
  const price = product.price;

  const rivals = products
    .filter((p) => p.price && Number(p.power_hp) === Number(product.power_hp) && isConcealed(p) === concealed && p.hot === product.hot)
    .sort((a, b) => a.price! - b.price!);
  const twin = products.find(
    (p) => p.id !== product.id && p.price && seriesName(p) === seriesName(product) && Number(p.power_hp) === Number(product.power_hp) && p.hot !== product.hot
  );
  const inverterRival = !product.inverter ? rivals.find((p) => p.inverter) : undefined;

  const rivalBrands = [...new Set(rivals.map((p) => brandName(p, brands)).filter(Boolean))].join(' و');
  const mode = product.hot ? 'بارد ساخن' : 'بارد فقط';
  const compareTitle = `أسعار تكييفات ${hp} حصان ${mode}${concealed ? ' كونسيلد' : ''} جنب بعض`;

  const faq: FaqItem[] = [
    price && {
      q: `سعر ${product.name_ar} كام؟`,
      a: `سعره عند ألفا إير ${formatPrice(price)}${
        product.price_before && product.price_before > price ? ` بدل ${formatPrice(product.price_before)}` : ''
      }. السعر للجهاز، والتوصيل والتركيب من 700 لـ 2,000 جنيه حسب القدرة والمكان${concealed ? '، وتركيب الكونسيلد بيتحدد بعد المعاينة' : ''}.`,
    },
    room && {
      q: `${product.name_ar} يكفي كام متر؟`,
      a: `قدرة ${hp} حصان مناسبة لمساحة لحد حوالي ${room.to} متر مربع في الظروف العادية (${room.exampleAr}). لو المكان في دور أخير أو عليه شمس قوية، خد القدرة اللي بعدها.`,
    },
    concealed && {
      q: 'التكييف الكونسيلد يكفي كام متر؟',
      a: 'بيتحدد بعد المعاينة، لأن الهوا بيتوزّع بمجاري على أكتر من أوضة. ابعتلنا رسم الشقة أو المساحات ونقولك القدرة المناسبة.',
    },
    twin &&
      price && {
        q: `الفرق بينه وبين نسخة ${twin.hot ? 'البارد ساخن' : 'البارد فقط'} إيه؟`,
        a: `نفس الموديل ونفس القدرة، بس ${
          twin.hot ? 'نسخة البارد ساخن بتدفّي في الشتا كمان' : 'نسخة البارد فقط بتبرّد بس ومن غير تدفئة'
        }، وسعرها ${formatPrice(twin.price!)}، يعني ${
          twin.price! > price ? `أغلى بـ ${formatPrice(twin.price! - price)}` : `أرخص بـ ${formatPrice(price - twin.price!)}`
        }.`,
      },
    inverterRival &&
      price &&
      inverterRival.price! > price && {
        q: 'آخد ده ولا إنفرتر بنفس القدرة؟',
        a: `أقرب إنفرتر بنفس القدرة عندنا ${inverterRival.name_ar} بسعر ${formatPrice(inverterRival.price!)}، يعني فرق ${formatPrice(
          inverterRival.price! - price
        )}. لو هتشغّل التكييف أكتر من 6 ساعات في اليوم، الإنفرتر أوفر في الكهربا. لو التشغيل قليل، العادي كفاية.`,
      },
  ].filter(Boolean) as FaqItem[];

  return (
    <>
      <JsonLd data={faqJsonLd(faq)} />

      {rivals.length > 1 && price && (
        <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
          <h2 className="mb-2 text-xl font-extrabold text-slate-900">{compareTitle}</h2>
          <p className="mb-4 max-w-3xl leading-relaxed text-slate-600">
            عندنا {rivals.length === 2 ? 'موديلين' : `${rivals.length} موديلات`} {hp} حصان {mode}{concealed ? ' كونسيلد' : ''} من {rivalBrands}، من {formatPrice(rivals[0].price!)} لحد{' '}
            {formatPrice(rivals[rivals.length - 1].price!)}. الجدول ده بيقارنهم بـ {seriesName(product)}.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-sky-50 text-slate-700">
                <tr>
                  <th className="p-2.5 font-bold">الموديل</th>
                  <th className="p-2.5 font-bold">السعر</th>
                  <th className="p-2.5 font-bold">الفرق</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rivals.map((p) => {
                  const current = p.id === product.id;
                  const diff = p.price! - price;
                  return (
                    <tr key={p.id} className={current ? 'bg-amber-50 font-bold' : ''}>
                      <td className="p-2.5">
                        {current ? (
                          <span className="text-slate-900">{seriesName(p)} (ده)</span>
                        ) : (
                          <Link href={productPath(p)} className="font-semibold text-sky-800 hover:underline">
                            {seriesName(p)}
                          </Link>
                        )}
                        <span className="block text-xs font-normal text-slate-500">
                          {typeLabel(p)}
                          {!inStock(p) && <span className="text-red-600"> · مش متوفر دلوقتي</span>}
                        </span>
                      </td>
                      <td className="whitespace-nowrap p-2.5 text-slate-900">{formatPrice(p.price!)}</td>
                      <td className="p-2.5 text-xs text-slate-600 sm:text-sm">
                        {current ? '—' : diff === 0 ? 'نفس السعر' : diff > 0 ? `أغلى ${formatPrice(diff)}` : `أرخص ${formatPrice(-diff)}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-slate-600">
            <Link href="/prices" className="font-semibold text-sky-800 hover:underline">كل أسعار التكييفات في جدول واحد</Link>
            {!concealed && (
              <>
                {' · '}
                <Link href="/calculator" className="font-semibold text-sky-800 hover:underline">احسب القدرة المناسبة لأوضتك</Link>
              </>
            )}
          </p>
        </section>
      )}

      <div className="mt-10">
        <FaqSection items={faq} title="أسئلة عن التكييف ده" />
      </div>
    </>
  );
}
