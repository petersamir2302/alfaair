'use client';

import { useEffect, useMemo, useState } from 'react';
import { Brand, Product } from '@/lib/supabase/types';
import { ProductCard } from './ProductCard';
import { useLanguage } from './LanguageProvider';
import { Search, X } from 'lucide-react';
import { brandKey, isConcealed, modelCode } from '@/lib/catalog';

interface ProductListProps {
  initialProducts: Product[];
  brands?: Brand[];
  /** Hide the search/filter bar (e.g. on landing pages that are already filtered). */
  hideControls?: boolean;
}

type Opt = { value: string; ar: string; en: string };

const BRAND_OPTS: Opt[] = [
  { value: 'all', ar: 'كل الماركات', en: 'All brands' },
  { value: 'carrier', ar: 'كاريير', en: 'Carrier' },
  { value: 'midea', ar: 'ميديا', en: 'Midea' },
];

const TYPE_OPTS: Opt[] = [
  { value: 'all', ar: 'الكل', en: 'All' },
  { value: 'fixed', ar: 'عادي', en: 'Fixed speed' },
  { value: 'inverter', ar: 'إنفرتر', en: 'Inverter' },
  { value: 'hot', ar: 'بارد ساخن', en: 'Cool/Heat' },
  { value: 'cold', ar: 'بارد فقط', en: 'Cool only' },
  { value: 'concealed', ar: 'كونسيلد', en: 'Concealed' },
];

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition md:text-sm ${
        active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
      }`}
    >
      {children}
    </button>
  );
}

export function ProductList({ initialProducts, brands = [], hideControls }: ProductListProps) {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const [q, setQ] = useState('');
  const [brand, setBrand] = useState('all');
  const [hp, setHp] = useState('all');
  const [type, setType] = useState('all');

  // /products?brand=carrier&hp=1.5 still opens filtered. Read in the browser so the page itself stays cached.
  useEffect(() => {
    if (hideControls) return;
    const params = new URLSearchParams(window.location.search);
    const b = params.get('brand');
    const h = params.get('hp');
    if (b === 'carrier' || b === 'midea') setBrand(b);
    if (h && !isNaN(Number(h))) setHp(h);
  }, [hideControls]);

  const hpOptions = useMemo(() => {
    const set = new Set(initialProducts.map((p) => p.power_hp).filter((x): x is number => x !== null && x !== undefined).map(Number));
    return Array.from(set).sort((a, b) => a - b);
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return initialProducts.filter((p) => {
      if (needle) {
        const hay = `${p.name_ar} ${p.name_en} ${modelCode(p) || ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (brand !== 'all' && brandKey(p, brands) !== brand) return false;
      if (hp !== 'all' && Number(p.power_hp) !== Number(hp)) return false;
      if (type === 'fixed' && p.inverter) return false;
      if (type === 'inverter' && !p.inverter) return false;
      if (type === 'hot' && !p.hot) return false;
      if (type === 'cold' && p.hot) return false;
      if (type === 'concealed' && !isConcealed(p)) return false;
      return true;
    });
  }, [initialProducts, brands, q, brand, hp, type]);

  const anyFilter = q || brand !== 'all' || hp !== 'all' || type !== 'all';

  return (
    <div>
      {!hideControls && (
        <div className="mb-5 space-y-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm md:p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 ltr:left-3 rtl:right-3" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={ar ? 'دوّر باسم التكييف أو رقم الموديل…' : 'Search by name or model…'}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 ltr:pl-10 ltr:pr-3 rtl:pl-3 rtl:pr-10"
            />
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {BRAND_OPTS.map((o) => (
              <Chip key={o.value} active={brand === o.value} onClick={() => setBrand(o.value)}>
                {ar ? o.ar : o.en}
              </Chip>
            ))}
            <span className="mx-1 w-px shrink-0 bg-slate-200" />
            <Chip active={hp === 'all'} onClick={() => setHp('all')}>
              {ar ? 'كل القدرات' : 'All HP'}
            </Chip>
            {hpOptions.map((h) => (
              <Chip key={h} active={Number(hp) === h} onClick={() => setHp(String(h))}>
                {h} {ar ? 'حصان' : 'HP'}
              </Chip>
            ))}
          </div>
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {TYPE_OPTS.map((o) => (
              <Chip key={o.value} active={type === o.value} onClick={() => setType(o.value)}>
                {ar ? o.ar : o.en}
              </Chip>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-500 md:text-sm">
            <span>{ar ? `${filtered.length} تكييف` : `${filtered.length} products`}</span>
            {anyFilter && (
              <button
                type="button"
                onClick={() => {
                  setQ('');
                  setBrand('all');
                  setHp('all');
                  setType('all');
                }}
                className="inline-flex items-center gap-1 font-semibold text-primary-dark hover:underline"
              >
                <X className="h-3.5 w-3.5" />
                {ar ? 'مسح الفلاتر' : 'Clear filters'}
              </button>
            )}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-slate-500">
          {ar ? 'مفيش تكييفات بالمواصفات دي. جرّب تغيّر الفلاتر.' : 'No products match. Try other filters.'}
        </div>
      ) : (
        <div data-reveal-grid className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
