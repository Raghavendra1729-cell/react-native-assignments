import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CartRow } from '@/components/CartRow';
import { useCart } from '@/context/CartContext';
import { confirmAction } from '@/utils/confirm';

export default function CartScreen() {
  const router = useRouter();
  const {
    cartItems,
    totalItems,
    totalAmount,
    addToCart,
    decrementQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const itemsLabel = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  const handleClear = () => {
    confirmAction(
      'Clear cart',
      'Remove everything from your cart?',
      'Clear',
      clearCart
    );
  };

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyMessage}>
            Add some campus essentials and they will show up here.
          </Text>
          <Pressable
            // dismissTo goes back to the Home already in the stack
            onPress={() => router.dismissTo('/')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}>
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <CartRow
            item={item}
            onIncrease={() => addToCart(item.product)}
            onDecrease={() => decrementQuantity(item.product.id)}
            onRemove={() => removeFromCart(item.product.id)}
          />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Your Cart</Text>
            <Pressable
              onPress={handleClear}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear cart">
              <Text style={styles.clearText}>Clear Cart</Text>
            </Pressable>
          </View>
        }
      />

      <View style={styles.footer}>
        <Text style={styles.footerItems}>{itemsLabel}</Text>
        <Text style={styles.footerTotal}>Total ₹{totalAmount.toFixed(2)}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  listContent: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  clearText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#b91c1c',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  footerItems: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4b5563',
  },
  footerTotal: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 15,
    lineHeight: 22,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: '#1f3a8a',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  pressed: {
    opacity: 0.8,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
});
