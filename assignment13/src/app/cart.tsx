import { StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';

// Simple version for now. The full cart list comes in the next assignment.
export default function CartScreen() {
  const { totalItems, totalAmount } = useCart();

  return (
    <View style={styles.box}>
      <Text style={styles.title}>My Cart</Text>
      <Text style={styles.line}>
        {totalItems} {totalItems === 1 ? 'item' : 'items'}, ₹
        {totalAmount.toFixed(2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f4f6fb',
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  line: {
    fontSize: 16,
    color: '#4b5563',
  },
});
