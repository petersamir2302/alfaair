import { createPublicClient } from '@/lib/supabase/public';
import type { Brand, Product } from '@/lib/supabase/types';
import { sortProducts } from '@/lib/catalog';
import { cleanDescription, roomSizeFor } from '@/lib/rooms';

// These throw on a database error instead of returning an empty list: pages are cached, so
// an empty list would replace a good page. When a refresh fails, Next keeps the last good one.

export async function getProducts(): Promise<Product[]> {
  const { data, error } = await createPublicClient().from('products').select('*');
  if (error) throw new Error(`Error fetching products: ${error.message}`);
  // One room size per capacity for the public pages; the admin screens still show the stored text.
  const products = ((data || []) as Product[]).map((p) => ({
    ...p,
    description_ar: cleanDescription(p.description_ar) || null,
    description_en: cleanDescription(p.description_en) || null,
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
