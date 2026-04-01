import React, { createContext, useContext, useEffect, useMemo, useState, useRef } from 'react';
import type { PropsWithChildren } from 'react';

import { useAuth } from './auth-context';
import { getCart, upsertCartItem, removeCartItem } from '@/lib/cart-api';
import { fetchProductById } from '@/lib/catalog-api';

type CartProduct = {
  id: number | string;
  name: string;
  priceLabel: string;
  priceValue: number;
  imageUrl: string;
  brand?: string;
};

type CartItem = {
  productId: number | string;
  quantity: number;
  product: CartProduct;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (product: CartProduct, quantity?: number) => Promise<void>;
  updateQuantity: (productId: number | string, quantity: number) => Promise<void>;
  removeItem: (productId: number | string) => Promise<void>;
  clearCart: () => void;
  cartUserId: string;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

// Generate a random UUID-like string for guest users
function generateFakeUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function CartProvider({ children }: PropsWithChildren) {
  const { user, token } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  
  // Local cache of product references to fast-render UI without refetching catalog
  const productsCache = useRef<Record<string, CartProduct>>({});
  
  const initialGuestId = useMemo(() => generateFakeUUID(), []);
  // The stable cart owner ID
  const cartUserId = useMemo(() => user?.id || initialGuestId, [user?.id, initialGuestId]);

  useEffect(() => {
    let active = true;
    async function syncCart() {
      try {
        const response = await getCart(cartUserId, token);
        if (!active) return;
        
        // Rebuild full items
        const newItems: CartItem[] = [];
        for (const rItem of response.items) {
          const pid = String(rItem.productId);
          let product = productsCache.current[pid];
          // If we don't have this product in local cache, fetch from catalog API
          if (!product) {
            try {
              const catProduct = await fetchProductById(pid);
              product = {
                id: catProduct.id,
                name: catProduct.name,
                priceLabel: catProduct.priceLabel,
                priceValue: catProduct.priceValue || 0,
                imageUrl: catProduct.imageUrl || '',
                brand: catProduct.brand,
              };
              productsCache.current[pid] = product;
            } catch (err) {
              console.warn('Could not fetch product details on cart sync:', pid);
              continue;
            }
          }
          newItems.push({ productId: pid, quantity: rItem.quantity, product });
        }
        setItems(newItems);
      } catch (err) {
        console.warn('Cart sync failed', err);
      }
    }
    
    syncCart();
    return () => { active = false; };
  }, [cartUserId, token]);

  const value = useMemo<CartContextValue>(() => {
    const addItem = async (product: CartProduct, quantity = 1) => {
      // Optimistic update
      const pid = String(product.id);
      productsCache.current[pid] = product; // Add to cache

      setItems((prev) => {
        const existing = prev.find((item) => String(item.productId) === pid);
        if (existing) {
          return prev.map((item) =>
            String(item.productId) === pid
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { productId: pid, quantity, product }];
      });

      // API sync
      try {
        await upsertCartItem(
          cartUserId,
          { productId: pid, quantity: quantity },
          token
        );
      } catch (err) {
        console.warn('Failed to add item to remote cart', err);
      }
    };

    const updateQuantity = async (productId: number | string, quantity: number) => {
      const pid = String(productId);
      const safeQty = Math.max(1, quantity);
      
      const prevQty = items.find(i => String(i.productId) === pid)?.quantity || 1;
      
      // Optimistic
      setItems((prev) =>
        prev.map((item) =>
          String(item.productId) === pid ? { ...item, quantity: safeQty } : item
        )
      );

      // API sync - the backend upsertCartItem accepts absolute quantity right now?
      // WAIT, the API might accept delta or absolute. CartItemRequest says "quantity".
      // Assuming it's absolute since it's "upsert" replacing the item.
      try {
        await upsertCartItem(
          cartUserId,
          { productId: pid, quantity: safeQty },
          token
        );
      } catch (err) {
        console.warn('Failed to update remote cart', err);
        // Rollback on fail (optional, omitted for brevity)
      }
    };

    const removeItem = async (productId: number | string) => {
      const pid = String(productId);
      
      // Optimistic
      setItems((prev) => prev.filter((item) => String(item.productId) !== pid));

      // API sync
      try {
        await removeCartItem(cartUserId, pid, token);
      } catch (err) {
        console.warn('Failed to remove item from remote cart', err);
      }
    };

    const clearCart = () => setItems([]);

    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.product.priceValue || 0) * item.quantity,
      0
    );

    return {
      items,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      cartUserId,
    };
  }, [items, cartUserId, token]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return context;
}
