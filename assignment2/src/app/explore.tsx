import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const pickupZones = [
  { id: 'block-c', name: 'Hostel Block C Desk', hours: '8:00 AM to 11:00 PM' },
  { id: 'library', name: 'Central Library Kiosk', hours: '9:00 AM to 9:00 PM' },
  { id: 'student-center', name: 'Student Activity Center', hours: '10:00 AM to 8:00 PM' },
];

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore CampusStore</Text>
        <Text style={styles.subtitle}>
          Pickup spots on campus and a bit about the app.
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionHeading}>Pickup spots</Text>
        {pickupZones.map((zone) => (
          <View key={zone.id} style={styles.zoneCard}>
            <Text style={styles.zoneName}>{zone.name}</Text>
            <Text style={styles.zoneHours}>{zone.hours}</Text>
          </View>
        ))}

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>About the app</Text>
          <Text style={styles.noteBody}>
            CampusStore lets students look through everyday campus things like
            stationery, snacks, study gear and bottles. It is for browsing only.
          </Text>
        </View>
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
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#dbe4ff',
    marginTop: 4,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    marginTop: 6,
  },
  zoneCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  zoneName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  zoneHours: {
    fontSize: 13,
    color: '#4b5563',
    marginTop: 4,
  },
  noteCard: {
    marginTop: 12,
    backgroundColor: '#eef2ff',
    borderRadius: 12,
    padding: 16,
  },
  noteTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e3a8a',
    marginBottom: 4,
  },
  noteBody: {
    fontSize: 14,
    lineHeight: 20,
    color: '#374151',
  },
});
