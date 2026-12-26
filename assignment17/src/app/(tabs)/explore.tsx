import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Category } from '@/types/category';
import { readableError } from '@/utils/errors';
import { withTimeout } from '@/utils/withTimeout';
import { supabase } from '../../../utils/supabase';

const pickupZones = [
  { id: 'block-c', name: 'Hostel Block C Desk', hours: '8:00 AM – 11:00 PM' },
  { id: 'library', name: 'Central Library Kiosk', hours: '9:00 AM – 9:00 PM' },
  { id: 'student-center', name: 'Student Activity Center', hours: '10:00 AM – 8:00 PM' },
];

export default function ExploreScreen() {
  const router = useRouter();
  const [categoryList, setCategoryList] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');

    async function loadCategories() {
      const client = supabase;
      if (!client) {
        setError('Supabase is not configured. Check your .env file.');
        setLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await withTimeout(
          client
            .from('category')
            .select('id,name,image')
            .order('id', { ascending: true })
        );

        if (!active) return;

        if (fetchError) {
          setError(readableError(fetchError));
        } else {
          setCategoryList(
            (data ?? []).map((item) => ({
              id: String(item.id),
              name: item.name,
              image: item.image,
            }))
          );
        }
      } catch (err) {
        if (!active) return;
        setError(readableError(err));
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCategories();

    return () => {
      active = false;
    };
  }, [attempt]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore CampusStore</Text>
        <Text style={styles.subtitle}>
          Campus pickup spots, browsing tips, and quick category jumps.
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionHeading}>Quick Jump to Categories</Text>
        {loading ? (
          <Text style={styles.helperText}>Loading categories...</Text>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText} accessibilityRole="alert">
              {error}
            </Text>
            <Pressable
              onPress={() => setAttempt((value) => value + 1)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
              <Text style={styles.chipText}>Try Again</Text>
            </Pressable>
          </View>
        ) : categoryList.length === 0 ? (
          <Text style={styles.helperText}>No categories available yet.</Text>
        ) : (
          <View style={styles.chipRow}>
            {categoryList.map((category) => (
              <Pressable
                key={category.id}
                onPress={() =>
                  router.navigate({
                    pathname: '/category/[id]',
                    params: { id: category.id },
                  })
                }
                accessibilityRole="button"
                style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
                <Text style={styles.chipText}>{category.name}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <Text style={styles.sectionHeading}>Campus Pickup Zones</Text>
        {pickupZones.map((zone) => (
          <View key={zone.id} style={styles.zoneCard}>
            <Text style={styles.zoneName}>{zone.name}</Text>
            <Text style={styles.zoneHours}>{zone.hours}</Text>
          </View>
        ))}

        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>About This App</Text>
          <Text style={styles.noteBody}>
            CampusStore is a student catalog browser for exploring everyday
            campus essentials across stationery, snacks, study gear, bottles,
            and room supplies.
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
  helperText: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 20,
  },
  errorBox: {
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 20,
  },
  errorText: {
    fontSize: 14,
    color: '#991b1b',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  chip: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd5e1',
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f3a8a',
  },
  pressed: {
    opacity: 0.75,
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
