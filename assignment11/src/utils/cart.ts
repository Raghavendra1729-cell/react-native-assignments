import type { CartItem } from '@/types/cart';
import type { Product } from '@/types/product';

// Plain functions with no React in them, so I can test them with node.
// Each one returns a new array and never changes the old one.

export function addItem(items: CartItem[], product: Product): CartItem[] {
  const exists = items.some((item) => item.product.id === product.id);
  if (!exists) {
    return [...items, { product, count: 1 }];
  }
  return items.map((item) =>
    item.product.id === product.id ? { ...item, count: item.count + 1 } : item
  );
}

export function countOf(items: CartItem[], productId: string): number {
  return items.find((item) => item.product.id === productId)?.count ?? 0;
}
