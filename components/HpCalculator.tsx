'use client';

import { useMemo, useState } from 'react';
import Link from './LocalLink';
import { ROOM_SIZES } from '@/lib/rooms';
import { formatHp, formatPrice } from '@/lib/catalog';
import { whatsappLink } from '@/lib/site';
import { useLanguage } from './LanguageProvider';

export interface CalcModel {
  id: string;
  name: string;
  path: string;
  hp: number;
  hot: boolean;
  inverter: boolean;
  price: number;
}

const FACTORS = [
  { key: 'roof', label: 'دور أخير أو روف', en: 'Top floor or roof' },
  { key: 'sun', label: 'الشمس داخلة بعد الضهر', en: 'Afternoon sun' },
  { key: 'glass', label: 'شبابيك أو واجهات إزاز كبيرة', en: 'Large windows or glass walls' },
  { key: 'kitchen', label: 'المطبخ مفتوح على المكان', en: 'Open kitchen' },
  { key: 'people', label: 'أكتر من 4 أفراد بشكل دايم', en: 'Usually more than 4 people' },
  { key: 'ceiling', label: 'السقف أعلى من 3.5 متر', en: 'Ceiling above 3.5 m' },
] as const;

const toNumber = (v: string) =>
  Number(v.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٫،]/g, '.'));

function Choice<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; t: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <fieldset>
      <legend className="mb-2 font-bold text-slate-900">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={value === o.v}
            onClick={() => onChange(o.v)}
            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              value === o.v ? 'border-[#12355c] bg-[#12355c] text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-500'
            }`}
          >
            {o.t}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function HpCalculator({ models }: { models: CalcModel[] }) {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const [length, setLength] = useState('4');
  const [width, setWidth] = useState('4');
  const [factors, setFactors] = useState<string[]>([]);
  const [mode, setMode] = useState<'cold' | 'hot'>('hot');
  const [hours, setHours] = useState<'short' | 'long'>('long');

  const area = useMemo(() => {
    const a = toNumber(length) * toNumber(width);
    return Number.isFinite(a) && a > 0 && a <= 1000 ? Math.round(a * 10) / 10 : null;
  }, [length, width]);

  // Same rule as the article: the table gives the size, any heat factor moves it up one step.
  const base = area === null ? -1 : ROOM_SIZES.findIndex((r) => area <= r.to);
  const index = area === null ? -1 : base === -1 ? ROOM_SIZES.length : base + (factors.length ? 1 : 0);
  const pick = index >= 0 && index < ROOM_SIZES.length ? ROOM_SIZES[index] : null;
  const tooBig = area !== null && !pick;

  const matches = useMemo(() => {
    if (!pick) return [];
    const wantInverter = hours === 'long';
    const sameHp = models.filter((m) => m.hp === pick.hp);
    const sameMode = sameHp.filter((m) => m.hot === (mode === 'hot'));
    return (sameMode.length ? sameMode : sameHp)
      .sort((a, b) => Number(b.inverter === wantInverter) - Number(a.inverter === wantInverter) || a.price - b.price)
      .slice(0, 4);
  }, [models, pick, mode, hours]);
  const modeMissing = matches.length > 0 && matches[0].hot !== (mode === 'hot');

  const heat = FACTORS.filter((f) => factors.includes(f.key)).map((f) => (ar ? f.label : f.en));
  const message = !ar
    ? pick
      ? `Hello, I used the calculator on your website: ${area} m² needs ${formatHp(pick.hp)} HP, ${mode === 'hot' ? 'cool/heat' : 'cool only'}${heat.length ? ` (${heat.join(', ')})` : ''}. What is the price with delivery and installation? My area: `
      : `Hello, I have a space of ${area ?? ''} m² and need a recommendation. My area: `
    : pick
    ? `السلام عليكم، حسبت القدرة على موقعكم: مساحة ${area} متر، والقدرة المناسبة ${formatHp(pick.hp)} حصان ${mode === 'hot' ? 'بارد ساخن' : 'بارد فقط'}${
        heat.length ? ` (${heat.join('، ')})` : ''
      }. عايز أعرف السعر بالتوصيل والتركيب. المنطقة: `
    : `السلام عليكم، عندي مساحة ${area ?? ''} متر ومحتاج ترشيح للتكييف المناسب. المنطقة: `;

  const input = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-center text-lg font-bold text-slate-900 focus:border-[#1f5f99] focus:outline-none focus:ring-2 focus:ring-sky-200';

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="grid content-start gap-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
        <div>
          <p className="mb-2 font-bold text-slate-900">{ar ? 'مقاس الأوضة بالمتر' : 'Room size in metres'}</p>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <input id="calc-length" aria-label={ar ? 'الطول بالمتر' : 'Length in metres'} inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} className={input} />
            <span className="text-xl font-bold text-slate-500">×</span>
            <input id="calc-width" aria-label={ar ? 'العرض بالمتر' : 'Width in metres'} inputMode="decimal" value={width} onChange={(e) => setWidth(e.target.value)} className={input} />
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 font-bold text-slate-900">{ar ? 'في المكان حاجة من دول؟' : 'Does any of this apply?'}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {FACTORS.map((f) => (
              <label key={f.key} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 has-[:checked]:border-[#1f5f99] has-[:checked]:bg-sky-50">
                <input
                  type="checkbox"
                  checked={factors.includes(f.key)}
                  onChange={(e) => setFactors((prev) => (e.target.checked ? [...prev, f.key] : prev.filter((k) => k !== f.key)))}
                  className="h-4 w-4 accent-[#1f5f99]"
                />
                {ar ? f.label : f.en}
              </label>
            ))}
          </div>
        </fieldset>

        <Choice label={ar ? 'عايزه يدفّي في الشتا؟' : 'Do you want heating in winter?'} value={mode} onChange={setMode} options={[{ v: 'hot', t: ar ? 'أيوه، بارد ساخن' : 'Yes, cool/heat' }, { v: 'cold', t: ar ? 'لأ، بارد فقط' : 'No, cool only' }]} />
        <Choice label={ar ? 'هيشتغل قد إيه في اليوم؟' : 'How long will it run each day?'} value={hours} onChange={setHours} options={[{ v: 'long', t: ar ? 'أكتر من 6 ساعات' : 'More than 6 hours' }, { v: 'short', t: ar ? 'أقل من 6 ساعات' : 'Less than 6 hours' }]} />
      </div>

      <div aria-live="polite" className="rounded-3xl bg-gradient-to-b from-[#12355c] to-[#0b1e36] p-5 text-white shadow-lg md:p-8">
        {area === null && <p className="text-lg font-bold">{ar ? 'اكتب طول وعرض الأوضة بالمتر عشان نحسبلك القدرة.' : 'Enter the room’s length and width in metres to see the right size.'}</p>}

        {pick && (
          <>
            <p className="text-sky-100/80">{ar ? `مساحة ${area} متر مربع، القدرة المناسبة` : `For ${area} m² you need`}</p>
            <p className="mb-2 mt-1 text-5xl font-black leading-tight">{formatHp(pick.hp)} {ar ? 'حصان' : 'HP'}</p>
            <p className="mb-5 text-sm leading-relaxed text-sky-100/80">
              {factors.length
                ? ar ? 'زوّدنا درجة في القدرة عشان المكان بيسخن أكتر من الطبيعي.' : 'We went up one size because the space gets hotter than usual.'
                : ar ? `القدرة دي بتكفي لحد حوالي ${pick.to} متر في الظروف العادية.` : `This size covers up to about ${pick.to} m² in normal conditions.`}{' '}
              {hours === 'long'
                ? ar ? 'ولأن التشغيل طويل، الإنفرتر أوفرلك في الكهربا.' : 'With long hours, an inverter saves you more electricity.'
                : ar ? 'ولأن التشغيل قليل، العادي كفاية.' : 'With short hours, fixed speed is enough.'}
            </p>
            {modeMissing && (
              <p className="mb-3 rounded-xl bg-white/10 px-3 py-2 text-sm">{ar ? `القدرة دي عندنا ${matches[0].hot ? 'بارد ساخن بس' : 'بارد فقط بس'}.` : `We only have this size as ${matches[0].hot ? 'cool/heat' : 'cool only'}.`}</p>
            )}
            <ul className="grid gap-2">
              {matches.map((m) => (
                <li key={m.id}>
                  <Link href={m.path} className="flex items-center justify-between gap-3 rounded-xl bg-white/10 px-3 py-3 text-sm hover:bg-white/20">
                    <span className="font-semibold">{m.name}</span>
                    <span className="shrink-0 font-bold text-amber-300">{formatPrice(m.price, language)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/ac/${pick.slug}`} className="mt-3 inline-block text-sm font-semibold text-sky-200 underline-offset-4 hover:underline">
              {ar ? 'كل موديلات القدرة دي وأسعارها' : 'All models and prices in this size'}
            </Link>
          </>
        )}

        {tooBig && (
          <>
            <p className="text-sky-100/80">{ar ? `مساحة ${area} متر مربع` : `${area} m²`}</p>
            <p className="my-2 text-2xl font-black leading-snug">{ar ? 'محتاجة أكتر من جهاز، أو كونسيلد' : 'You need more than one unit, or a concealed one'}</p>
            <p className="mb-4 text-sm leading-relaxed text-sky-100/80">
              {ar
                ? 'المساحة دي أكبر من قدرة جهاز حائطي واحد في الظروف دي. الأحسن توزيعها على جهازين، أو تكييف كونسيلد (مخفي في السقف) بمجاري هوا، وده بيتحدد بعد المعاينة.'
                : 'This space is more than one wall unit can handle in these conditions. Split it between two units, or use a concealed ducted unit in the ceiling, which we size after a site visit.'}
            </p>
            <Link href="/ac/concealed" className="inline-block rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/20">{ar ? 'شوف التكييفات الكونسيلد' : 'See concealed units'}</Link>
          </>
        )}

        {area !== null && (
          <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="mt-6 block rounded-xl bg-[#25D366] px-5 py-3.5 text-center font-bold text-white">
            {ar ? 'ابعت النتيجة على واتساب واعرف السعر بالتركيب' : 'Send the result on WhatsApp and get the installed price'}
          </a>
        )}
      </div>
    </div>
  );
}
