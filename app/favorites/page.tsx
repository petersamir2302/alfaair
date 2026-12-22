import { Header } from '@/components/Header';
import { FavoritesView } from '@/components/FavoritesView';
import { SyncSavedProducts } from '@/components/SyncSavedProducts';
import { getProducts } from '@/lib/data';
import { toFresh } from '@/lib/saved';
import type { Metadata } from 'next';

export const revalidate = 300;

export const metadata: Metadata = {
  title: "التكييفات المفضلة",
  description: "التكييفات اللي حفظتها.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function FavoritesPage() {
  const products = (await getProducts()).map(toFresh);
  return (
    <main className="min-h-screen">
      <Header />
      <div className="container mx-auto px-4 py-8 pt-24">
        <SyncSavedProducts products={products} />
        <FavoritesView />
      </div>
    </main>
  );
}

