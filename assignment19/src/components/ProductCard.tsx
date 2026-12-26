import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { QuantitySelector } from '@/components/QuantitySelector';
import { useCart } from '@/context/CartContext';
import type { Product } from '@/types/product';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  const count = getProductCount(product.id);
  const [imageError, setImageError] = useState(false);

  return (
    <View style={styles.card}>
      <View style={styles.imageWrapper}>
        {imageError ? (
          <View style={styles.imageFallback}>
            <Text style={styles.fallbackText}>
              {product.name.slice(0, 2).toUpperCase()}
            </Text>
          </View>
        ) : (
          <Image
            source={{ uri: product.image }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        )}
      </View>

      <Text style={styles.name} numberOfLines={2}>
        {product.name}
      </Text>
      <Text style={styles.quantity} numberOfLines={1}>
        {product.quantity}
      </Text>

      <View style={styles.footerRow}>
        <Text style={styles.price}>₹{product.price.toFixed(2)}</Text>
        {count === 0 ? (
          <Pressable
            onPress={() => addToCart(product)}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name}`}
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.addButtonPressed,
            ]}>
            <Text style={styles.addButtonText}>ADD</Text>
          </Pressable>
        ) : (
          <QuantitySelector
            name={product.name}
            count={count}
            onDecrease={() => decrementQuantity(product.id)}
            onIncrease={() => addToCart(product)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    justifyContent: 'space-between',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  imageWrapper: {
    width: '100%',
    height: 112,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#eef2ff',
    marginBottom: 8,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dbeafe',
  },
  fallbackText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1e3a8a',
  },
  name: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: '700',
    color: '#111827',
    minHeight: 38,
  },
  quantity: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: '#1f3a8a',
    backgroundColor: '#eef2ff',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
  },
  addButtonPressed: {
    opacity: 0.75,
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#1f3a8a',
  },
});
