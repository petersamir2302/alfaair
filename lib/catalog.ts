import type { Brand, Product } from '@/lib/supabase/types';
import { specFor } from '@/lib/specs';

const UUID_AT_END = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[–—_/\\.,()+]+/g, ' ')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
    .replace(/-$/, '');
}

/** Readable product URL: /products/<english-name-slug>-<uuid>. The uuid keeps lookups exact. */
export function productPath(product: Pick<Product, 'id' | 'name_en'>): string {
  const slug = slugify(product.name_en || '');
  return slug ? `/products/${slug}-${product.id}` : `/products/${product.id}`;
}

/** Accepts "slug-<uuid>" or a bare uuid; returns the uuid or null. */
export function productIdFromParam(param: string): string | null {
  const m = decodeURIComponent(param).match(UUID_AT_END);
  return m ? m[1].toLowerCase() : null;
}

/** Strips HTML so descriptions can be used in meta tags / card snippets. */
export function plainText(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

const MODEL_RE = /\b((?:53|42|38)[A-Z]{2,}[A-Z0-9]*-?[0-9A-Z]*(?:-[0-9A-Z]+)?|M1S[A-Z0-9]+-[0-9A-Z]+(?:-[0-9A-Z]+)?|MS[A-Z0-9]+-[0-9A-Z]+(?:-[0-9A-Z]+)?)\b/;

/** Model code from the official table, or best effort from the text of a product added later (e.g. 53KHCT12N-708). */
export function modelCode(product: Product): string | null {
  const known = specFor(product)?.model;
  if (known) return known;
  const text = [product.name_en, product.name_ar, product.additional_specs_ar, product.additional_specs_en, plainText(product.description_ar)]
    .filter(Boolean)
    .join(' ');
  const m = text.match(MODEL_RE);
  return m ? m[1] : null;
}

export type BrandKey = 'carrier' | 'midea' | 'other';

export function brandKey(product: Product, brands: Brand[] = []): BrandKey {
  const b = brands.find((x) => x.id === product.brand_id);
  const text = `${b?.name_en || ''} ${b?.name_ar || ''} ${product.name_en || ''} ${product.name_ar || ''}`.toLowerCase();
  if (text.includes('carrier') || text.includes('كاريير') || text.includes('كارير')) return 'carrier';
  if (text.includes('midea') || text.includes('ميديا')) return 'midea';
  return 'other';
}

export function brandName(product: Product, brands: Brand[] = [], lang: 'ar' | 'en' = 'ar'): string | null {
  const b = brands.find((x) => x.id === product.brand_id);
  if (b) return lang === 'ar' ? b.name_ar : b.name_en;
  const k = brandKey(product, brands);
  if (k === 'carrier') return lang === 'ar' ? 'كاريير' : 'Carrier';
  if (k === 'midea') return lang === 'ar' ? 'ميديا' : 'Midea';
  return null;
}

export function isConcealed(product: Product): boolean {
  const t = `${product.name_ar} ${product.name_en}`.toLowerCase();
  return t.includes('كونسيلد') || t.includes('مخفي') || t.includes('concealed') || t.includes('ducted');
}

/** Model family without the capacity and mode, e.g. "كاريير أوبتيماكس برو" / "Carrier Optimax Pro". */
export function seriesName(product: Pick<Product, 'name_ar' | 'name_en'>, lang: 'ar' | 'en' = 'ar'): string {
  if (lang === 'en' && product.name_en) return product.name_en.replace(/\s+[\d.]+\s+HP.*$/i, '').replace(/\s+Concealed Ducted$/i, ' (concealed)').trim();
  const name = (product.name_ar || product.name_en || '').replace(/^تكييف\s+/, '');
  const cut = name.search(/\s+[\d.]+\s+حصان/);
  return (cut > 0 ? name.slice(0, cut) : name).replace(/\s*\(مخفي في السقف\)/, '').trim();
}

export function formatHp(hp: number | null | undefined): string {
  if (hp === null || hp === undefined) return '';
  return Number(hp).toString();
}

export function formatPrice(n: number, lang: 'ar' | 'en' = 'ar'): string {
  return `${Math.round(n).toLocaleString('en-US')} ${lang === 'ar' ? 'ج.م' : 'EGP'}`;
}

export function discountPercent(product: Product): number | null {
  if (!product.price || !product.price_before || product.price_before <= product.price) return null;
  return Math.round((1 - product.price / product.price_before) * 100);
}

export function sortProducts<T extends Product>(products: T[]): T[] {
  return [...products].sort((a, b) => {
    const oa = a.order ?? Infinity;
    const ob = b.order ?? Infinity;
    if (oa !== ob) return oa - ob;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

// ---- SEO landing pages: /ac/<slug> ----

export interface CategoryPage {
  slug: string;
  titleAr: string; // H1 and <title>
  shortAr: string; // chip / link label
  introAr: string;
  titleEn: string;
  shortEn: string;
  introEn: string;
  /** Brand + capacity pages: the two broader pages they belong to. Kept out of the footer and chips. */
  parents?: string[];
  match: (p: Product, brands: Brand[]) => boolean;
}

const hpIs = (p: Product, hp: number) => Number(p.power_hp) === hp;

export const CATEGORY_PAGES: CategoryPage[] = [
  {
    slug: 'carrier',
    titleAr: 'أسعار تكييف كاريير في مصر',
    shortAr: 'تكييفات كاريير',
    introAr:
      'كل موديلات تكييف كاريير اللي بنبيعها: أوبتيماكس برو، إكس كول، إكس كول إنفرتر، أوبتيماكس إنفرتر وكلاسيكول كونسيلد. ألفا إير موزع معتمد لكاريير، والأسعار هنا محدّثة بأسعار السوق.',
    titleEn: 'Carrier Air Conditioner Prices in Egypt',
    shortEn: 'Carrier',
    introEn: 'Every Carrier model we sell: Optimax Pro, XCOOL, XCOOL Inverter, Optimax Inverter and ClassiCool concealed units. Alfa Air is an authorized Carrier distributor, and these prices follow the market.',
    match: (p, b) => brandKey(p, b) === 'carrier',
  },
  {
    slug: 'midea',
    titleAr: 'أسعار تكييف ميديا في مصر',
    shortAr: 'تكييفات ميديا',
    introAr:
      'كل موديلات تكييف ميديا: ميشن برو، إكستريم برو، AI إيكو ماستر إنفرتر وميشن إنفرتر. ألفا إير موزع معتمد لميديا مع ضمان الوكيل.',
    titleEn: 'Midea Air Conditioner Prices in Egypt',
    shortEn: 'Midea',
    introEn: 'Every Midea model we sell: Mission Pro, Xtream Pro, AI EcoMaster Inverter and Mission Inverter. Alfa Air is an authorized Midea distributor, with the official agent warranty.',
    match: (p, b) => brandKey(p, b) === 'midea',
  },
  {
    slug: '1-5-hp',
    titleAr: 'أسعار تكييف 1.5 حصان',
    shortAr: '1.5 حصان',
    introAr: 'تكييفات 1.5 حصان من كاريير وميديا، بارد فقط وبارد ساخن، عادي وإنفرتر. مناسبة لأوض حتى حوالي 16 متر مربع.',
    titleEn: '1.5 HP Air Conditioner Prices in Egypt',
    shortEn: '1.5 HP',
    introEn: 'Carrier and Midea 1.5 HP air conditioners, cool only and cool/heat, fixed speed and inverter. Right for rooms up to about 16 m².',
    match: (p) => hpIs(p, 1.5) && !isConcealed(p),
  },
  {
    slug: '2-25-hp',
    titleAr: 'أسعار تكييف 2.25 حصان',
    shortAr: '2.25 حصان',
    introAr: 'تكييفات 2.25 حصان من كاريير وميديا، مناسبة للريسبشن والأوض الكبيرة حتى حوالي 24 متر مربع.',
    titleEn: '2.25 HP Air Conditioner Prices in Egypt',
    shortEn: '2.25 HP',
    introEn: 'Carrier and Midea 2.25 HP air conditioners for receptions and large bedrooms up to about 24 m².',
    match: (p) => hpIs(p, 2.25) && !isConcealed(p),
  },
  {
    slug: '3-hp',
    titleAr: 'أسعار تكييف 3 حصان',
    shortAr: '3 حصان',
    introAr: 'تكييفات 3 حصان من كاريير وميديا للمساحات الواسعة حتى حوالي 32 متر مربع، بارد فقط وبارد ساخن وإنفرتر.',
    titleEn: '3 HP Air Conditioner Prices in Egypt',
    shortEn: '3 HP',
    introEn: 'Carrier and Midea 3 HP air conditioners for spaces up to about 32 m²: cool only, cool/heat and inverter.',
    match: (p) => hpIs(p, 3) && !isConcealed(p),
  },
  {
    slug: '4-5-hp',
    titleAr: 'أسعار تكييف 4 و 5 حصان',
    shortAr: '4 و 5 حصان',
    introAr: 'تكييفات سبليت 4 و 5 حصان للمحلات والمكاتب والصالات الكبيرة، من كاريير وميديا.',
    titleEn: '4 and 5 HP Air Conditioner Prices in Egypt',
    shortEn: '4 and 5 HP',
    introEn: 'Wall-mounted 4 and 5 HP Carrier and Midea units for shops, offices and large halls.',
    match: (p) => Number(p.power_hp) >= 4 && !isConcealed(p),
  },
  {
    slug: 'inverter',
    titleAr: 'أسعار تكييف إنفرتر',
    shortAr: 'إنفرتر',
    introAr: 'تكييفات إنفرتر من كاريير وميديا بكل القدرات. الكمبروسر بيهدّي سرعته بدل ما يفصل ويقوم، فبيوفّر كهربا أكتر كل ما ساعات التشغيل زادت.',
    titleEn: 'Inverter Air Conditioner Prices in Egypt',
    shortEn: 'Inverter',
    introEn: 'Carrier and Midea inverter air conditioners in every capacity. The compressor slows down instead of switching off and on, so the longer you run it, the more electricity it saves.',
    match: (p) => !!p.inverter,
  },
  {
    slug: 'cool-heat',
    titleAr: 'أسعار تكييف بارد ساخن',
    shortAr: 'بارد ساخن',
    introAr: 'تكييفات بارد ساخن تشتغل صيف وشتا، من كاريير وميديا، عادي وإنفرتر.',
    titleEn: 'Cool and Heat Air Conditioner Prices in Egypt',
    shortEn: 'Cool / heat',
    introEn: 'Air conditioners that cool in summer and heat in winter, from Carrier and Midea, fixed speed and inverter.',
    match: (p) => !!p.hot,
  },
  {
    slug: 'concealed',
    titleAr: 'أسعار تكييف كونسيلد (مخفي في السقف)',
    shortAr: 'كونسيلد',
    introAr:
      'تكييفات كاريير كلاسيكول كونسيلد (دكت مخفي في السقف) من 1.5 لحد 7.5 حصان، عادي وإنفرتر، للفلل والمكاتب والمحلات.',
    titleEn: 'Concealed (Ducted) Air Conditioner Prices in Egypt',
    shortEn: 'Concealed',
    introEn: 'Carrier ClassiCool concealed units, hidden in the ceiling with air ducts, from 1.5 to 7.5 HP, fixed speed and inverter, for villas, offices and shops.',
    match: (p) => isConcealed(p),
  },
];

// "سعر تكييف كاريير 1.5 حصان" is how people search, so each brand + capacity has its own page.
const COMBO_INTRO: Record<string, string> = {
  'carrier-1-5-hp':
    'كل موديلات كاريير 1.5 حصان: أوبتيماكس برو وإكس كول العادي، وإكس كول إنفرتر. القدرة دي لأوضة نوم أو مكتب لحد حوالي 16 متر. لو الأوضة في دور أخير أو الشمس داخلة عليها بعد الضهر، بص على 2.25 حصان.',
  'carrier-2-25-hp':
    'كل موديلات كاريير 2.25 حصان: أوبتيماكس برو وإكس كول العادي، وإكس كول إنفرتر. القدرة دي لأوضة ماستر كبيرة أو ريسبشن صغير، من 17 لحد حوالي 24 متر.',
  'carrier-3-hp':
    'كل موديلات كاريير 3 حصان: أوبتيماكس برو وإكس كول العادي، وإكس كول إنفرتر. القدرة دي لريسبشن أو صالة من 25 لحد حوالي 32 متر، والتشغيل فيها بيبقى طويل، فقارن سعر الإنفرتر قبل ما تقرر.',
  'midea-1-5-hp':
    'كل موديلات ميديا 1.5 حصان: ميشن برو وإكستريم برو العادي، وAI إيكو ماستر إنفرتر. القدرة دي لأوضة نوم أو أوضة أطفال أو مكتب لحد حوالي 16 متر.',
  'midea-2-25-hp':
    'كل موديلات ميديا 2.25 حصان: ميشن برو وإكستريم برو العادي، وAI إيكو ماستر إنفرتر. القدرة دي لأوضة كبيرة أو ريسبشن صغير، من 17 لحد حوالي 24 متر.',
  'midea-3-hp':
    'كل موديلات ميديا 3 حصان: ميشن برو وإكستريم برو العادي، وAI إيكو ماستر إنفرتر. القدرة دي لريسبشن أو صالة من 25 لحد حوالي 32 متر.',
};

const COMBO_INTRO_EN: Record<string, string> = {
  'carrier-1-5-hp':
    'Every Carrier 1.5 HP model: Optimax Pro and XCOOL fixed speed, and XCOOL Inverter. This size suits a bedroom or office up to about 16 m². For a top floor or strong afternoon sun, look at 2.25 HP.',
  'carrier-2-25-hp':
    'Every Carrier 2.25 HP model: Optimax Pro and XCOOL fixed speed, and XCOOL Inverter. This size suits a large master bedroom or a small reception, from 17 to about 24 m².',
  'carrier-3-hp':
    'Every Carrier 3 HP model: Optimax Pro and XCOOL fixed speed, and XCOOL Inverter. This size suits a reception or hall from 25 to about 32 m². These rooms usually run for hours, so compare the inverter price before you decide.',
  'midea-1-5-hp':
    'Every Midea 1.5 HP model: Mission Pro and Xtream Pro fixed speed, and AI EcoMaster Inverter. This size suits a bedroom, a child’s room or an office up to about 16 m².',
  'midea-2-25-hp':
    'Every Midea 2.25 HP model: Mission Pro and Xtream Pro fixed speed, and AI EcoMaster Inverter. This size suits a large room or a small reception, from 17 to about 24 m².',
  'midea-3-hp':
    'Every Midea 3 HP model: Mission Pro and Xtream Pro fixed speed, and AI EcoMaster Inverter. This size suits a reception or hall from 25 to about 32 m².',
};

for (const [brand, brandAr, brandEn] of [['midea', 'ميديا', 'Midea'], ['carrier', 'كاريير', 'Carrier']] as const) {
  for (const [hpSlug, hp] of [['1-5-hp', 1.5], ['2-25-hp', 2.25], ['3-hp', 3]] as const) {
    const slug = `${brand}-${hpSlug}`;
    CATEGORY_PAGES.push({
      slug,
      titleAr: `سعر تكييف ${brandAr} ${hp} حصان`,
      shortAr: `${brandAr} ${hp} حصان`,
      introAr: COMBO_INTRO[slug],
      titleEn: `${brandEn} ${hp} HP Air Conditioner Prices in Egypt`,
      shortEn: `${brandEn} ${hp} HP`,
      introEn: COMBO_INTRO_EN[slug],
      parents: [brand, hpSlug],
      match: (p, b) => brandKey(p, b) === brand && hpIs(p, hp) && !isConcealed(p),
    });
  }
}

/** The broad pages, for menus and chips. */
export const MAIN_CATEGORIES = CATEGORY_PAGES.filter((c) => !c.parents);

/** Narrower pages for a broad one; for a brand + capacity page, its two parents and its sisters. */
export function relatedCategories(cat: CategoryPage): CategoryPage[] {
  if (!cat.parents) return CATEGORY_PAGES.filter((c) => c.parents?.includes(cat.slug));
  const parents = CATEGORY_PAGES.filter((c) => cat.parents!.includes(c.slug));
  const sisters = CATEGORY_PAGES.filter((c) => c.slug !== cat.slug && c.parents?.some((x) => cat.parents!.includes(x)));
  return [...sisters, ...parents];
}

/** Texts of a category page in one language. */
export const categoryText = (c: CategoryPage, lang: 'ar' | 'en') =>
  lang === 'ar' ? { title: c.titleAr, short: c.shortAr, intro: c.introAr } : { title: c.titleEn, short: c.shortEn, intro: c.introEn };

export function categoryBySlug(slug: string): CategoryPage | undefined {
  return CATEGORY_PAGES.find((c) => c.slug === slug);
}
