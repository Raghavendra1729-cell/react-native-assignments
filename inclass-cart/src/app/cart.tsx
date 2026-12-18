import { Stack, useRouter } from 'expo-router';
import {
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BillSummary } from '@/components/BillSummary';
import { CartItemCard } from '@/components/CartItemCard';
import { useCart } from '@/context/CartContext';

export default function CartScreen() {
  const router = useRouter();
  const { cartItems, totalItems, totalAmount, clearCart } = useCart();

  const confirmClearCart = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Remove everything from your cart?')) {
        clearCart();
      }
      return;
    }
    Alert.alert('Clear cart', 'Remove everything from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearCart },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: 'My Cart' }} />

      {cartItems.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyMessage}>
            Add some campus essentials and they will show up here.
          </Text>
          <Pressable
            onPress={() => router.replace('/')}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}>
            <Text style={styles.primaryButtonText}>Start Shopping</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={cartItems}
          keyExtractor={(item) => item.product.id}
          renderItem={({ item }) => <CartItemCard item={item} />}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Your Cart</Text>
                <Text style={styles.subtitle}>
                  {totalItems} {totalItems === 1 ? 'item' : 'items'} in your
                  cart
                </Text>
              </View>
              <Pressable
                onPress={confirmClearCart}
                accessibilityRole="button"
                accessibilityLabel="Clear cart">
                <Text style={styles.clearText}>Clear Cart</Text>
              </Pressable>
            </View>
          }
          ListFooterComponent={
            <View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Item total</Text>
                <Text style={styles.totalValue}>₹{totalAmount.toFixed(2)}</Text>
              </View>
              <BillSummary itemSubtotal={totalAmount} totalUnits={totalItems} />
            </View>
          }
        />
      )}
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
    paddingBottom: 32,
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
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#b91c1c',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
  },
  totalValue: {
    fontSize: 17,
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
  buttonPressed: {
    opacity: 0.8,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
});
