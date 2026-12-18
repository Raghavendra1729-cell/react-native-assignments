import { StyleSheet, Text, View } from 'react-native';

type BillSummaryProps = {
  itemSubtotal: number;
  totalUnits: number;
};

// Illustrative charges only. There is no checkout, so nothing here is charged.
const DELIVERY_FEE = 25;
const HANDLING_FEE = 5;

export function BillSummary({ itemSubtotal, totalUnits }: BillSummaryProps) {
  const estimatedTotal = itemSubtotal + DELIVERY_FEE + HANDLING_FEE;

  return (
    <View style={styles.box}>
      <Text style={styles.heading}>Bill Summary</Text>

      <View style={styles.row}>
        <Text style={styles.label}>
          Item subtotal ({totalUnits} {totalUnits === 1 ? 'item' : 'items'})
        </Text>
        <Text style={styles.value}>₹{itemSubtotal.toFixed(2)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Delivery fee (illustrative)</Text>
        <Text style={styles.value}>₹{DELIVERY_FEE.toFixed(2)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Handling charge (illustrative)</Text>
        <Text style={styles.value}>₹{HANDLING_FEE.toFixed(2)}</Text>
      </View>

      <View style={[styles.row, styles.totalRow]}>
        <Text style={styles.totalLabel}>Estimated total</Text>
        <Text style={styles.totalValue}>₹{estimatedTotal.toFixed(2)}</Text>
      </View>
      <Text style={styles.note}>
        Delivery and handling are sample values. Checkout and payment are not
        built yet.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginTop: 4,
  },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    color: '#4b5563',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  totalValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  note: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 6,
  },
});
