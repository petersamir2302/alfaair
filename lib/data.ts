import { createPublicClient } from '@/lib/supabase/public';
import type { Brand, Product } from '@/lib/supabase/types';
import { sortProducts } from '@/lib/catalog';
import { cleanDescription, roomSizeFor } from '@/lib/rooms';
import { productText, seriesFlags, textBlock, usesReviewedFlags, usesReviewedText } from '@/lib/descriptions';

/** Drops leftovers typed while testing the admin form (one short word such as "fgfgf"). */
const realNote = (text: string | null) => (text && (text.trim().length > 12 || /\s/.test(text.trim())) ? text : null);

/** Reviewed description and switches, unless the product was edited in the admin panel since the review. */
function reviewed(p: Product): Product {
  const ar = productText(p, 'ar');
  const en = productText(p, 'en');
  const useText = ar && en && usesReviewedText(p);
  return {
    ...p,
    ...(usesReviewedFlags(p) ? seriesFlags(p) : {}),
    description_ar: useText ? textBlock(ar, 'ar') : cleanDescription(p.description_ar) || null,
    description_en: useText ? textBlock(en, 'en') : cleanDescription(p.description_en) || (en ? textBlock(en, 'en') : null),
    additional_specs_ar: realNote(p.additional_specs_ar),
    additional_specs_en: realNote(p.additional_specs_en),
  };
}

/** Lists and cards don't show descriptions: leaving them out makes those pages much lighter. */
export function forCards(products: Product[]): Product[] {
  return products.map((p) => ({ ...p, description_ar: null, description_en: null, additional_specs_ar: null, additional_specs_en: null }));
}

// These throw on a database error instead of returning an empty list: pages are cached, so
// an empty list would replace a good page. When a refresh fails, Next keeps the last good one.

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await createPublicClient().from('products').select('*');
  if (error) throw new Error(`Error fetching products: ${error.message}`);
  // One room size per capacity for the public pages; the admin screens still show the stored text.
  const products = ((data || []) as Product[]).map((p) => ({
    ...reviewed(p),
    coverage_area_sqm: roomSizeFor(p)?.to ?? null,
  }));
  return sortProducts(products);
}

export async function getProduct(id: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.id === id) ?? null;
}

export async function getBrands(): Promise<Brand[]> {
  const { data, error } = await createPublicClient().from('brands').select('*');
  if (error) throw new Error(`Error fetching brands: ${error.message}`);
  return (data || []) as Brand[];
}

/** Date of the last change in the catalogue (prices are part of it). */
export function catalogUpdatedAt(products: Pick<Product, 'updated_at'>[]): Date | null {
  const times = products.map((p) => (p.updated_at ? new Date(p.updated_at).getTime() : 0)).filter(Boolean);
  return times.length ? new Date(Math.max(...times)) : null;
}
