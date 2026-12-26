import type { Product } from '@/types/product';

// count is how many the shopper picked. The pack size ("750 ml") stays in product.quantity.
export type CartItem = {
  product: Product;
  count: number;
};
