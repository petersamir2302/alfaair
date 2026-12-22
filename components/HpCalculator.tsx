'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ROOM_SIZES } from '@/lib/rooms';
import { formatHp, formatPrice } from '@/lib/catalog';
import { whatsappLink } from '@/lib/site';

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
  { key: 'roof', label: 'دور أخير أو روف' },
  { key: 'sun', label: 'الشمس داخلة بعد الضهر' },
  { key: 'glass', label: 'شبابيك أو واجهات إزاز كبيرة' },
  { key: 'kitchen', label: 'المطبخ مفتوح على المكان' },
  { key: 'people', label: 'أكتر من 4 أفراد بشكل دايم' },
  { key: 'ceiling', label: 'السقف أعلى من 3.5 متر' },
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

  const message = pick
    ? `السلام عليكم، حسبت القدرة على موقعكم: مساحة ${area} متر، والقدرة المناسبة ${formatHp(pick.hp)} حصان ${mode === 'hot' ? 'بارد ساخن' : 'بارد فقط'}${
        factors.length ? ` (${FACTORS.filter((f) => factors.includes(f.key)).map((f) => f.label).join('، ')})` : ''
      }. عايز أعرف السعر بالتوصيل والتركيب. المنطقة: `
    : `السلام عليكم، عندي مساحة ${area ?? ''} متر ومحتاج ترشيح للتكييف المناسب. المنطقة: `;

  const input = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-center text-lg font-bold text-slate-900 focus:border-[#1f5f99] focus:outline-none focus:ring-2 focus:ring-sky-200';

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="grid content-start gap-6 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm md:p-8">
        <div>
          <p className="mb-2 font-bold text-slate-900">مقاس الأوضة بالمتر</p>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
            <input id="calc-length" aria-label="الطول بالمتر" inputMode="decimal" value={length} onChange={(e) => setLength(e.target.value)} className={input} />
            <span className="text-xl font-bold text-slate-400">×</span>
            <input id="calc-width" aria-label="العرض بالمتر" inputMode="decimal" value={width} onChange={(e) => setWidth(e.target.value)} className={input} />
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 font-bold text-slate-900">في المكان حاجة من دول؟</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {FACTORS.map((f) => (
              <label key={f.key} className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 has-[:checked]:border-[#1f5f99] has-[:checked]:bg-sky-50">
                <input
                  type="checkbox"
                  checked={factors.includes(f.key)}
                  onChange={(e) => setFactors((prev) => (e.target.checked ? [...prev, f.key] : prev.filter((k) => k !== f.key)))}
                  className="h-4 w-4 accent-[#1f5f99]"
                />
                {f.label}
              </label>
            ))}
          </div>
        </fieldset>

        <Choice label="عايزه يدفّي في الشتا؟" value={mode} onChange={setMode} options={[{ v: 'hot', t: 'أيوه، بارد ساخن' }, { v: 'cold', t: 'لأ، بارد فقط' }]} />
        <Choice label="هيشتغل قد إيه في اليوم؟" value={hours} onChange={setHours} options={[{ v: 'long', t: 'أكتر من 6 ساعات' }, { v: 'short', t: 'أقل من 6 ساعات' }]} />
      </div>

      <div aria-live="polite" className="rounded-3xl bg-gradient-to-b from-[#12355c] to-[#0b1e36] p-5 text-white shadow-lg md:p-8">
        {area === null && <p className="text-lg font-bold">اكتب طول وعرض الأوضة بالمتر عشان نحسبلك القدرة.</p>}

        {pick && (
          <>
            <p className="text-sky-100/80">مساحة {area} متر مربع، القدرة المناسبة</p>
            <p className="mb-2 mt-1 text-5xl font-black leading-tight">{formatHp(pick.hp)} حصان</p>
            <p className="mb-5 text-sm leading-relaxed text-sky-100/80">
              {factors.length
                ? 'زوّدنا درجة في القدرة عشان المكان بيسخن أكتر من الطبيعي.'
                : `القدرة دي بتكفي لحد حوالي ${pick.to} متر في الظروف العادية.`}{' '}
              {hours === 'long' ? 'ولأن التشغيل طويل، الإنفرتر أوفرلك في الكهربا.' : 'ولأن التشغيل قليل، العادي كفاية.'}
            </p>
            {modeMissing && (
              <p className="mb-3 rounded-xl bg-white/10 px-3 py-2 text-sm">القدرة دي عندنا {matches[0].hot ? 'بارد ساخن بس' : 'بارد فقط بس'}.</p>
            )}
            <ul className="grid gap-2">
              {matches.map((m) => (
                <li key={m.id}>
                  <Link href={m.path} className="flex items-center justify-between gap-3 rounded-xl bg-white/10 px-3 py-3 text-sm hover:bg-white/20">
                    <span className="font-semibold">{m.name}</span>
                    <span className="shrink-0 font-bold text-amber-300">{formatPrice(m.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href={`/ac/${pick.slug}`} className="mt-3 inline-block text-sm font-semibold text-sky-200 underline-offset-4 hover:underline">
              كل موديلات القدرة دي وأسعارها
            </Link>
          </>
        )}

        {tooBig && (
          <>
            <p className="text-sky-100/80">مساحة {area} متر مربع</p>
            <p className="my-2 text-2xl font-black leading-snug">محتاجة أكتر من جهاز، أو كونسيلد</p>
            <p className="mb-4 text-sm leading-relaxed text-sky-100/80">
              المساحة دي أكبر من قدرة جهاز حائطي واحد في الظروف دي. الأحسن توزيعها على جهازين، أو تكييف كونسيلد (مخفي في السقف) بمجاري هوا، وده بيتحدد بعد المعاينة.
            </p>
            <Link href="/ac/concealed" className="inline-block rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold hover:bg-white/20">شوف التكييفات الكونسيلد</Link>
          </>
        )}

        {area !== null && (
          <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="mt-6 block rounded-xl bg-[#25D366] px-5 py-3.5 text-center font-bold text-white">
            ابعت النتيجة على واتساب واعرف السعر بالتركيب
          </a>
        )}
      </div>
    </div>
  );
}
