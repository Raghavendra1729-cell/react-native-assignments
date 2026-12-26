import { Pressable, StyleSheet, Text, View } from 'react-native';

type QuantitySelectorProps = {
  name: string;
  count: number;
  onDecrease: () => void;
  onIncrease: () => void;
};

export function QuantitySelector({
  name,
  count,
  onDecrease,
  onIncrease,
}: QuantitySelectorProps) {
  return (
    <View style={styles.stepper}>
      <Pressable
        onPress={onDecrease}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Remove one ${name}`}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Text style={styles.symbol}>-</Text>
      </Pressable>
      <Text style={styles.count} accessibilityLabel={`${count} ${name} in cart`}>
        {count}
      </Text>
      <Pressable
        onPress={onIncrease}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={`Add one more ${name}`}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Text style={styles.symbol}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f3a8a',
    borderRadius: 8,
  },
  button: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  symbol: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
  },
  count: {
    minWidth: 18,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '800',
    color: '#ffffff',
  },
});
