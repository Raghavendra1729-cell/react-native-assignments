import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';
import {
  addItem,
  countOf,
  decrementItem,
  sumAmount,
  sumItems,
} from '@/utils/cart';

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (product: Product) => void;
  decrementQuantity: (productId: string) => void;
  getProductCount: (productId: string) => number;
  totalItems: number;
  totalAmount: number;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    setCartItems((prev) => addItem(prev, product));
  };

  const decrementQuantity = (productId: string) => {
    setCartItems((prev) => decrementItem(prev, productId));
  };

  const getProductCount = (productId: string) => countOf(cartItems, productId);

  // Worked out from cartItems on every render. There is no second copy to keep in sync.
  const totalItems = sumItems(cartItems);
  const totalAmount = sumAmount(cartItems);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        decrementQuantity,
        getProductCount,
        totalItems,
        totalAmount,
      }}>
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
