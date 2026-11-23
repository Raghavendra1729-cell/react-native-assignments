import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.appName}>CampusStore</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>
          <View style={styles.locationBox}>
            <Text style={styles.locationLabel}>Delivering to</Text>
            <Text style={styles.locationText}>Hostel Block C</Text>
          </View>
        </View>

        <TextInput
          style={styles.searchInput}
          placeholder="Search pens, notebooks, snacks, bottles..."
          placeholderTextColor="#7a7f87"
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <Text style={styles.sectionIntro}>
          Everything you need for hostel life and lectures, from stationery and
          snacks to study gear and room essentials. Pick a category to start
          browsing.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  header: {
    backgroundColor: '#1f3a8a',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'web' ? 84 : 16,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
    paddingRight: 12,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
  },
  tagline: {
    fontSize: 14,
    color: '#dbe4ff',
    marginTop: 2,
  },
  locationBox: {
    alignItems: 'flex-end',
  },
  locationLabel: {
    fontSize: 11,
    color: '#b6c6f5',
  },
  locationText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  searchInput: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  sectionIntro: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4b5563',
  },
});
