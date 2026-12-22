import type { Product } from '@/lib/supabase/types';

/** The fields of a saved product (cart, compare, favourites) that change over time. */
export type FreshProduct = Pick<Product, 'id' | 'name_ar' | 'name_en' | 'price' | 'price_before' | 'inventory' | 'images' | 'image_url'>;

export const toFresh = (p: Product): FreshProduct => ({
  id: p.id,
  name_ar: p.name_ar,
  name_en: p.name_en,
  price: p.price,
  price_before: p.price_before,
  inventory: p.inventory,
  images: p.images,
  image_url: p.image_url,
});

/** Today's price and stock on products a visitor saved earlier; products no longer sold are dropped. */
export function refreshSaved<T>(items: T[], fresh: FreshProduct[], get: (item: T) => Product, set: (item: T, product: Product) => T): T[] {
  if (!fresh.length) return items;
  const byId = new Map(fresh.map((p) => [p.id, p]));
  let changed = false;
  const next: T[] = [];
  for (const item of items) {
    const old = get(item);
    const now = byId.get(old.id);
    if (!now) {
      changed = true;
      continue;
    }
    const same = (Object.keys(now) as (keyof FreshProduct)[]).every((k) => JSON.stringify(old[k] ?? null) === JSON.stringify(now[k] ?? null));
    if (same) next.push(item);
    else {
      changed = true;
      next.push(set(item, { ...old, ...now }));
    }
  }
  return changed ? next : items;
}
