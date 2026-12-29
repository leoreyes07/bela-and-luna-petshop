import React, { createContext, useContext, useState, useMemo, useCallback, useEffect, ReactNode } from 'react';
import { getUnitPrice } from '../../shared/pricing';
import { Product, CartItemType } from '../constants';
import {
  CART_STORAGE_KEY,
  deserializeCart,
  loadCartFromStorage,
  saveCartToStorage,
} from './cartStorage';

interface CartContextType {
  cart: CartItemType[];
  cartCount: number;
  totalPrice: number;
  addToCart: (product: Product, size?: string) => void;
  removeFromCart: (indexToRemove: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItemType[]>(() => loadCartFromStorage());

  useEffect(() => {
    saveCartToStorage(cart);
  }, [cart]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY || event.key === null) {
        setCart(deserializeCart(event.newValue));
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const cartCount = cart.length;
  const totalPrice = useMemo(() => cart.reduce((sum, item) => sum + item.price, 0), [cart]);

  const addToCart = (product: Product, size: string = 'M') => {
    let price = product.price;
    try {
      price = getUnitPrice(product.id, size);
    } catch {
      price = product.price;
    }
    setCart((prev) => [...prev, { product, size, price }]);
  };

  const removeFromCart = (indexToRemove: number) => {
    setCart((prev) => prev.filter((_, i) => i !== indexToRemove));
  };

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  return (
    <CartContext.Provider value={{ cart, cartCount, totalPrice, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
