import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import type { CartItem } from '@/types/cart';

type CartItemCardProps = {
  item: CartItem;
};

export function CartItemCard({ item }: CartItemCardProps) {
  const { addToCart, decrementQuantity, removeFromCart } = useCart();
  const [imageError, setImageError] = useState(false);
  const { product, count } = item;
  const lineTotal = product.price * count;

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

      <View style={styles.details}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={2}>
            {product.name}
          </Text>
          <Text style={styles.lineTotal}>₹{lineTotal.toFixed(2)}</Text>
        </View>
        <Text style={styles.quantity}>{product.quantity}</Text>
        <Text style={styles.unitPrice}>
          ₹{product.price} x {count}
        </Text>

        <View style={styles.actionsRow}>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => decrementQuantity(product.id)}
              accessibilityRole="button"
              accessibilityLabel={`Remove one ${product.name}`}
              style={styles.stepperButton}>
              <Text style={styles.stepperText}>-</Text>
            </Pressable>
            <Text style={styles.stepperCount}>{count}</Text>
            <Pressable
              onPress={() => addToCart(product)}
              accessibilityRole="button"
              accessibilityLabel={`Add one more ${product.name}`}
              style={styles.stepperButton}>
              <Text style={styles.stepperText}>+</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => removeFromCart(product.id)}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${product.name} from cart`}>
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 12,
  },
  imageWrapper: {
    width: 84,
    height: 84,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#eef2ff',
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
  details: {
    flex: 1,
    marginLeft: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  name: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  quantity: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  unitPrice: {
    fontSize: 13,
    color: '#4b5563',
    marginTop: 2,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f3a8a',
    borderRadius: 8,
  },
  stepperButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  stepperText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
  stepperCount: {
    minWidth: 20,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
  removeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#b91c1c',
  },
});
