import { StyleSheet, Text } from 'react-native';

import { useCart } from '@/context/CartContext';

// Temporary line for testing the shared cart. The floating cart bar replaces it later.
export function CartCountNote() {
  const { cartItems } = useCart();
  const units = cartItems.reduce((sum, item) => sum + item.count, 0);

  return (
    <Text style={styles.note}>
      Cart: {units} {units === 1 ? 'unit' : 'units'} in {cartItems.length}{' '}
      {cartItems.length === 1 ? 'row' : 'rows'}
    </Text>
  );
}

const styles = StyleSheet.create({
  note: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '700',
    color: '#166534',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginTop: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
});
