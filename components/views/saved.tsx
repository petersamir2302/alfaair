import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import { CartView } from '@/components/CartView';
import { CompareView } from '@/components/CompareView';
import { FavoritesView } from '@/components/FavoritesView';
import { SyncSavedProducts } from '@/components/SyncSavedProducts';
import { getProducts } from '@/lib/data';
import type { Lang } from '@/lib/locale';
import { toFresh } from '@/lib/saved';

const PAGES = {
  cart: { View: CartView, ar: ['سلة التسوق', 'راجع التكييفات اللي اخترتها وابعت طلبك.'], en: ['Shopping cart', 'Review your air conditioners and send your order.'] },
  compare: { View: CompareView, ar: ['مقارنة التكييفات', 'قارن بين التكييفات جنب بعض.'], en: ['Compare air conditioners', 'Compare air conditioners side by side.'] },
  favorites: { View: FavoritesView, ar: ['التكييفات المفضلة', 'التكييفات اللي حفظتها.'], en: ['Saved air conditioners', 'The air conditioners you saved.'] },
};
export type SavedPage = keyof typeof PAGES;

export function savedMetadata(page: SavedPage, lang: Lang): Metadata {
  const [title, description] = PAGES[page][lang];
  return { title, description, robots: { index: false, follow: false } };
}

/** Cart, compare and favourites: kept in the visitor's browser, refreshed with today's prices. */
export async function SavedView({ page }: { page: SavedPage }) {
  const { View } = PAGES[page];
  const products = (await getProducts()).map(toFresh);
  return (
    <main className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 py-8 pt-24">
        <SyncSavedProducts products={products} />
        <View />
      </div>
    </main>
  );
}
