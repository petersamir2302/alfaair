'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '@/lib/supabase/types';
import { refreshSaved, type FreshProduct } from '@/lib/saved';

interface CompareContextType {
  compareItems: Product[];
  addToCompare: (product: Product) => boolean; // Returns true if should redirect to compare page
  removeFromCompare: (productId: string) => void;
  isInCompare: (productId: string) => boolean;
  clearCompare: () => void;
  canAddMore: () => boolean;
  maxItems: number;
  syncCompare: (fresh: FreshProduct[]) => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

const MAX_COMPARE_ITEMS = 4;
const STORAGE_KEY = 'alfaair_compare_items';

export function CompareProvider({ children }: { children: ReactNode }) {
  const [compareItems, setCompareItems] = useState<Product[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCompareItems(parsed);
      } catch (error) {
        console.error('Error loading compare items:', error);
      }
    }
  }, []);

  // Save to localStorage whenever compareItems changes
  useEffect(() => {
    if (compareItems.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(compareItems));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [compareItems]);

  const syncCompare = (fresh: FreshProduct[]) => {
    setCompareItems((prev) => refreshSaved(prev, fresh, (p) => p, (_, product) => product));
  };

  /** Returns true when there is now something to compare with, so the caller can open the compare page. */
  const addToCompare = (product: Product): boolean => {
    if (compareItems.some((p) => p.id === product.id) || compareItems.length >= MAX_COMPARE_ITEMS) return false;
    setCompareItems((prev) => (prev.some((p) => p.id === product.id) || prev.length >= MAX_COMPARE_ITEMS ? prev : [...prev, product]));
    return compareItems.length === 1;
  };

  const canAddMore = () => {
    return compareItems.length < MAX_COMPARE_ITEMS;
  };

  const removeFromCompare = (productId: string) => {
    setCompareItems((prev) => prev.filter((p) => p.id !== productId));
  };

  const isInCompare = (productId: string) => {
    return compareItems.some((p) => p.id === productId);
  };

  const clearCompare = () => {
    setCompareItems([]);
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        addToCompare,
        removeFromCompare,
        isInCompare,
        clearCompare,
        syncCompare,
        canAddMore,
        maxItems: MAX_COMPARE_ITEMS,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
}

