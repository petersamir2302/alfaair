import type { Product } from '@/lib/supabase/types';
import { isConcealed } from '@/lib/catalog';

// The one room-size table for the whole site (same numbers as the article
// /blog/ac-size-for-room-area). Catalogue descriptions carried different sizes for the same
// horsepower (14, 24 and 25 m² for 1.5 HP), so they are removed with cleanDescription().
export const ROOM_SIZES = [
  { hp: 1.5, from: 0, to: 16, slug: '1-5-hp', exampleAr: 'أوضة نوم 4×4، أوضة أطفال، مكتب صغير', exampleEn: '4×4 bedroom, child’s room, small office' },
  { hp: 2.25, from: 17, to: 24, slug: '2-25-hp', exampleAr: 'أوضة نوم ماستر كبيرة، ريسبشن صغير', exampleEn: 'Large master bedroom, small reception' },
  { hp: 3, from: 25, to: 32, slug: '3-hp', exampleAr: 'ريسبشن متوسط، صالة مفتوحة', exampleEn: 'Medium reception, open hall' },
  { hp: 4, from: 33, to: 40, slug: '4-5-hp', exampleAr: 'ريسبشن كبير، محل صغير، مكتب مفتوح', exampleEn: 'Large reception, small shop, open office' },
  { hp: 5, from: 41, to: 48, slug: '4-5-hp', exampleAr: 'صالة كبيرة، محل، قاعة اجتماعات', exampleEn: 'Large hall, shop, meeting room' },
] as const;

export type RoomSize = (typeof ROOM_SIZES)[number];

/** Room size for a wall-mounted unit; null for concealed units (depends on the duct design). */
export function roomSizeFor(p: Pick<Product, 'power_hp' | 'name_ar' | 'name_en'>): RoomSize | null {
  if (isConcealed(p as Product)) return null;
  return ROOM_SIZES.find((r) => r.hp === Number(p.power_hp)) ?? null;
}

const AREA_CLAIM_AR =
  /[-•\s]*(?:مثالي|مناسب)\s+لل(?:غرف|مساحات)(?:\s+الكبيرة)?\s+حتى\s+[\d٠-٩]+\s*متر(?:\s*مربع)?(?:\s*تقريب(?:اً|ًا|ا))?\s*\.?/g;
const AREA_CLAIM_EN =
  /[-•\s]*(?:Ideal|Suitable) for (?:large )?(?:rooms|spaces) up to (?:about )?\d+\s*(?:square meters|sqm|m²)\s*\.?/gi;

/** Product description without the conflicting room-size sentence. */
export function cleanDescription(text: string | null | undefined): string {
  if (!text) return '';
  return text
    .replace(AREA_CLAIM_AR, '\n')
    .replace(AREA_CLAIM_EN, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
