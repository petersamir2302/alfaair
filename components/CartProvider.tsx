'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product } from '@/lib/supabase/types';
import { trackAddToCart } from '@/lib/analytics';
import { refreshSaved, type FreshProduct } from '@/lib/saved';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  isInCart: (productId: string) => boolean;
  getCartItem: (productId: string) => CartItem | undefined;
  openCart: () => void;
  closeCart: () => void;
  isCartOpen: boolean;
  syncCart: (fresh: FreshProduct[]) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const STORAGE_KEY = 'alfaair_cart_items';

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setCartItems(parsed);
      } catch (error) {
        console.error('Error loading cart items:', error);
      }
    }
  }, []);

  // Save to localStorage whenever cartItems changes
  useEffect(() => {
    if (cartItems.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [cartItems]);

  const addToCart = (product: Product, quantity: number = 1) => {
    setCartItems((prev) => {
      const existingItem = prev.find((item) => item.product.id === product.id);
      
      if (existingItem) {
        // Update quantity if product already in cart
        const newQuantity = existingItem.quantity + quantity;
        const maxQuantity = product.inventory ?? Infinity;
        
        // Check inventory limit
        if (newQuantity > maxQuantity) {
          return prev; // Don't update if exceeds inventory
        }
        
        const updatedItems = prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: newQuantity }
            : item
        );
        
        // Track add to cart event (even for quantity updates)
        trackAddToCart({
          id: product.id,
          name: product.name_en || product.name_ar,
          price: product.price || undefined,
          quantity: quantity, // Track the quantity added, not total
          brand: undefined,
          category: undefined,
        });
        
        return updatedItems;
      } else {
        // Add new item to cart
        const newItems = [...prev, { product, quantity }];
        
        // Track add to cart event
        trackAddToCart({
          id: product.id,
          name: product.name_en || product.name_ar,
          price: product.price || undefined,
          quantity: quantity,
          brand: undefined,
          category: undefined,
        });
        
        return newItems;
      }
    });
    // Open cart drawer when item is added
    setIsCartOpen(true);
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prev) => {
      const item = prev.find((item) => item.product.id === productId);
      if (!item) return prev;

      const maxQuantity = item.product.inventory ?? Infinity;
      const newQuantity = Math.min(quantity, maxQuantity);

      return prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: newQuantity }
          : item
      );
    });
  };

  const syncCart = (fresh: FreshProduct[]) => {
    setCartItems((prev) => refreshSaved(prev, fresh, (i) => i.product, (i, product) => ({ ...i, product })));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => {
      const price = item.product.price ?? 0;
      return total + price * item.quantity;
    }, 0);
  };

  const isInCart = (productId: string) => {
    return cartItems.some((item) => item.product.id === productId);
  };

  const getCartItem = (productId: string) => {
    return cartItems.find((item) => item.product.id === productId);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalItems,
        getTotalPrice,
        isInCart,
        getCartItem,
        openCart,
        closeCart,
        isCartOpen,
        syncCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}


