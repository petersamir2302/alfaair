import Link from './LocalLink';
import type { Brand, Product } from '@/lib/supabase/types';
import { brandName, formatHp, formatPrice, isConcealed, productPath, seriesName } from '@/lib/catalog';
import { roomSizeFor } from '@/lib/rooms';
import { FaqSection, faqJsonLd } from '@/components/FaqSection';
import type { FaqItem } from '@/lib/faq';
import type { Lang } from '@/lib/locale';
import { JsonLd } from '@/lib/seo';

const inStock = (p: Product) => p.inventory === null || p.inventory === undefined || p.inventory > 0;

/**
 * Server-rendered section under the product: who it fits, how its price compares with the
 * other models of the same capacity, and short answers. Everything comes from the live
 * catalogue, so it never goes stale and every page says something of its own.
 */
export function ProductInsights({ product, products, brands, lang }: { product: Product; products: Product[]; brands: Brand[]; lang: Lang }) {
  const ar = lang === 'ar';
  const money = (x: number) => formatPrice(x, lang);
  const nameOf = (p: Product) => (ar ? p.name_ar : p.name_en) || p.name_ar;
  const series = (p: Product) => seriesName(p, lang);
  const typeLabel = (p: Product) => (p.inverter ? (ar ? 'إنفرتر' : 'Inverter') : ar ? 'عادي' : 'Fixed speed');

  const hp = formatHp(product.power_hp);
  const concealed = isConcealed(product);
  const room = roomSizeFor(product);
  const price = product.price;
  const name = nameOf(product);

  const rivals = products
    .filter((p) => p.price && Number(p.power_hp) === Number(product.power_hp) && isConcealed(p) === concealed && p.hot === product.hot)
    .sort((a, b) => a.price! - b.price!);
  const twin = products.find(
    (p) => p.id !== product.id && p.price && seriesName(p) === seriesName(product) && Number(p.power_hp) === Number(product.power_hp) && p.hot !== product.hot
  );
  const inverterRival = !product.inverter ? rivals.find((p) => p.inverter) : undefined;

  const rivalBrands = [...new Set(rivals.map((p) => brandName(p, brands, lang)).filter(Boolean))].join(ar ? ' و' : ' and ');
  const mode = product.hot ? (ar ? 'بارد ساخن' : 'cool/heat') : ar ? 'بارد فقط' : 'cool only';
  const kind = ar ? `${hp} حصان ${mode}${concealed ? ' كونسيلد' : ''}` : `${hp} HP ${mode}${concealed ? ' concealed' : ''}`;

  const faq: FaqItem[] = [
    price && {
      q: ar ? `سعر ${name} كام؟` : `How much is the ${name}?`,
      a: ar
        ? `سعره عند ألفا إير ${money(price)}${
            product.price_before && product.price_before > price ? ` بدل ${money(product.price_before)}` : ''
          }. السعر للجهاز، والتوصيل والتركيب من 700 لـ 2,000 جنيه حسب القدرة والمكان${concealed ? '، وتركيب الكونسيلد بيتحدد بعد المعاينة' : ''}.`
        : `It costs ${money(price)} at Alfa Air${
            product.price_before && product.price_before > price ? `, down from ${money(product.price_before)}` : ''
          }. The price is for the unit; delivery and installation cost EGP 700 to 2,000 depending on capacity and location${concealed ? ', and concealed installation is quoted after a site visit' : ''}.`,
    },
    room && {
      q: ar ? `${name} يكفي كام متر؟` : `What room size does the ${name} cover?`,
      a: ar
        ? `قدرة ${hp} حصان مناسبة لمساحة لحد حوالي ${room.to} متر مربع في الظروف العادية (${room.exampleAr}). لو المكان في دور أخير أو عليه شمس قوية، خد القدرة اللي بعدها.`
        : `${hp} HP suits up to about ${room.to} m² in normal conditions (${room.exampleEn}). For a top floor or strong sun, go one size up.`,
    },
    concealed && {
      q: ar ? 'التكييف الكونسيلد يكفي كام متر؟' : 'What area does a concealed unit cover?',
      a: ar
        ? 'بيتحدد بعد المعاينة، لأن الهوا بيتوزّع بمجاري على أكتر من أوضة. ابعتلنا رسم الشقة أو المساحات ونقولك القدرة المناسبة.'
        : 'We set that after a site visit, because the air is ducted to more than one room. Send us the floor plan or the areas and we’ll recommend a capacity.',
    },
    twin &&
      price && {
        q: ar ? `الفرق بينه وبين نسخة ${twin.hot ? 'البارد ساخن' : 'البارد فقط'} إيه؟` : `How is it different from the ${twin.hot ? 'cool/heat' : 'cool-only'} version?`,
        a: ar
          ? `نفس الموديل ونفس القدرة، بس ${
              twin.hot ? 'نسخة البارد ساخن بتدفّي في الشتا كمان' : 'نسخة البارد فقط بتبرّد بس ومن غير تدفئة'
            }، وسعرها ${money(twin.price!)}، يعني ${twin.price! > price ? `أغلى بـ ${money(twin.price! - price)}` : `أرخص بـ ${money(price - twin.price!)}`}.`
          : `Same model and capacity, but ${twin.hot ? 'the cool/heat version also heats in winter' : 'the cool-only version has no heating'}. It costs ${money(twin.price!)}, which is ${
              twin.price! > price ? `${money(twin.price! - price)} more` : `${money(price - twin.price!)} less`
            }.`,
      },
    inverterRival &&
      price &&
      inverterRival.price! > price && {
        q: ar ? 'آخد ده ولا إنفرتر بنفس القدرة؟' : 'Should I take this or an inverter of the same size?',
        a: ar
          ? `أقرب إنفرتر بنفس القدرة عندنا ${nameOf(inverterRival)} بسعر ${money(inverterRival.price!)}، يعني فرق ${money(
              inverterRival.price! - price
            )}. لو هتشغّل التكييف أكتر من 6 ساعات في اليوم، الإنفرتر أوفر في الكهربا. لو التشغيل قليل، العادي كفاية.`
          : `Our closest inverter of the same size is the ${nameOf(inverterRival)} at ${money(inverterRival.price!)}, ${money(
              inverterRival.price! - price
            )} more. If you run it more than 6 hours a day, the inverter uses less electricity. For short use, fixed speed is enough.`,
      },
  ].filter(Boolean) as FaqItem[];

  return (
    <>
      <JsonLd data={faqJsonLd(faq)} />

      {rivals.length > 1 && price && (
        <section className="mt-5 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
          <h2 className="mb-2 text-xl font-extrabold text-slate-900">{ar ? `أسعار تكييفات ${kind} جنب بعض` : `${kind} prices side by side`}</h2>
          <p className="mb-4 max-w-3xl leading-relaxed text-slate-600">
            {ar
              ? `عندنا ${rivals.length === 2 ? 'موديلين' : `${rivals.length} موديلات`} ${kind} من ${rivalBrands}، من ${money(rivals[0].price!)} لحد ${money(rivals[rivals.length - 1].price!)}. الجدول ده بيقارنهم بـ ${series(product)}.`
              : `We have ${rivals.length} ${kind} models from ${rivalBrands}, from ${money(rivals[0].price!)} to ${money(rivals[rivals.length - 1].price!)}. This table compares them with the ${series(product)}.`}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="bg-sky-50 text-slate-700">
                <tr>
                  {(ar ? ['الموديل', 'السعر', 'الفرق'] : ['Model', 'Price', 'Difference']).map((h) => <th key={h} scope="col" className="p-2.5 text-start font-bold">{h}</th>)}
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
                          <span className="text-slate-900">{series(p)} {ar ? '(ده)' : '(this one)'}</span>
                        ) : (
                          <Link href={productPath(p)} className="font-semibold text-sky-800 hover:underline">
                            {series(p)}
                          </Link>
                        )}
                        <span className="block text-xs font-normal text-slate-500">
                          {typeLabel(p)}
                          {!inStock(p) && <span className="text-red-600"> · {ar ? 'مش متوفر دلوقتي' : 'out of stock'}</span>}
                        </span>
                      </td>
                      <td className="whitespace-nowrap p-2.5 text-slate-900">{money(p.price!)}</td>
                      <td className="p-2.5 text-xs text-slate-600 sm:text-sm">
                        {current ? '—' : diff === 0 ? (ar ? 'نفس السعر' : 'Same price') : diff > 0 ? (ar ? `أغلى ${money(diff)}` : `${money(diff)} more`) : ar ? `أرخص ${money(-diff)}` : `${money(-diff)} less`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-slate-600">
            <Link href="/prices" className="font-semibold text-sky-800 hover:underline">{ar ? 'كل أسعار التكييفات في جدول واحد' : 'Every price in one table'}</Link>
            {!concealed && (
              <>
                {' · '}
                <Link href="/calculator" className="font-semibold text-sky-800 hover:underline">{ar ? 'احسب القدرة المناسبة لأوضتك' : 'Work out the right size for your room'}</Link>
              </>
            )}
          </p>
        </section>
      )}

      <div className="mt-10">
        <FaqSection items={faq} lang={lang} title={ar ? 'أسئلة عن التكييف ده' : 'Questions about this unit'} />
      </div>
    </>
  );
}
