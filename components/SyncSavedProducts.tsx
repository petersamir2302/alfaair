'use client';

import { useEffect } from 'react';
import type { FreshProduct } from '@/lib/saved';
import { useCart } from './CartProvider';
import { useCompare } from './CompareProvider';
import { useFavorites } from './FavoriteProvider';

/** Cart, compare and favourites live in the visitor's browser; this gives them today's prices and stock. */
export function SyncSavedProducts({ products }: { products: FreshProduct[] }) {
  const { cartItems, syncCart } = useCart();
  const { compareItems, syncCompare } = useCompare();
  const { favoriteItems, syncFavorites } = useFavorites();

  useEffect(() => {
    if (cartItems.length) syncCart(products);
    if (compareItems.length) syncCompare(products);
    if (favoriteItems.length) syncFavorites(products);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, cartItems.length, compareItems.length, favoriteItems.length]);

  return null;
}
