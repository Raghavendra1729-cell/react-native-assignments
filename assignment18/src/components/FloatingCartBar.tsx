import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '@/context/CartContext';

// Screens add this much bottom padding while the bar is visible.
export const CART_BAR_SPACE = 88;

type FloatingCartBarProps = {
  // extra gap for screens that have the tab bar under them
  bottomOffset?: number;
};

export function FloatingCartBar({ bottomOffset = 0 }: FloatingCartBarProps) {
  const { totalItems, totalAmount } = useCart();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  if (totalItems === 0) return null;

  const itemsLabel = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;
  const amountLabel = `₹${totalAmount.toFixed(2)}`;

  return (
    <View style={[styles.wrapper, { bottom: insets.bottom + bottomOffset + 12 }]}>
      <Pressable
        // navigate, not push: a quick double tap must not open two cart screens
        onPress={() => router.navigate('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${itemsLabel}, ${amountLabel}`}
        style={({ pressed }) => [styles.bar, pressed && styles.barPressed]}>
        <View>
          <Text style={styles.itemsText}>{itemsLabel}</Text>
          <Text style={styles.amountText}>{amountLabel}</Text>
        </View>
        <Text style={styles.viewCartText}>View Cart &gt;</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 10,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#15803d',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 14,
    elevation: 6,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  barPressed: {
    opacity: 0.85,
  },
  itemsText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#dcfce7',
  },
  amountText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#ffffff',
  },
  viewCartText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#ffffff',
  },
});
