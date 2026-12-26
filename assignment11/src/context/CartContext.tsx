import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import { addItem, countOf } from '@/utils/cart';

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  getProductCount: (productId: string) => number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    setCartItems((prev) => addItem(prev, product));
  };

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, getProductCount }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return context;
}
