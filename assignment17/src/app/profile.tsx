import { StyleSheet, Text, View } from 'react-native';

// Placeholder. It shows no account details, the real profile comes in the next assignment.
export default function ProfileScreen() {
  return (
    <View style={styles.box}>
      <Text style={styles.title}>Signed in</Text>
      <Text style={styles.line}>Your profile will be shown here.</Text>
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
    fontSize: 15,
    color: '#4b5563',
  },
});
