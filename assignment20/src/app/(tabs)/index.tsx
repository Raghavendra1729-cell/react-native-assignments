import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryCard } from '@/components/CategoryCard';
import { CART_BAR_SPACE, FloatingCartBar } from '@/components/FloatingCartBar';
import { BottomTabInset } from '@/constants/theme';
import { useCart } from '@/context/CartContext';
import type { Category } from '@/types/category';
import { readableError } from '@/utils/errors';
import { withTimeout } from '@/utils/withTimeout';
import { supabase } from '../../../utils/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const { totalItems } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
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
        setError(
          'Supabase is not configured. Copy .env.example to .env and add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY.'
        );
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
          const normalized: Category[] = (data ?? []).map((item) => ({
            id: String(item.id),
            name: item.name,
            image: item.image,
          }));
          setCategoryList(normalized);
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

  const trimmedQuery = searchQuery.trim();

  const handleCategoryPress = (category: Category) => {
    router.navigate({
      pathname: '/category/[id]',
      params: { id: category.id },
    });
  };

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
          <Pressable
            onPress={() => router.navigate('/profile')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Account"
            style={({ pressed }) => [
              styles.accountButton,
              pressed && styles.clearButtonPressed,
            ]}>
            <View style={styles.accountHead} />
            <View style={styles.accountBody} />
          </Pressable>
        </View>

        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            accessibilityLabel="Search products"
            placeholder="Search pens, notebooks, snacks, bottles..."
            placeholderTextColor="#7a7f87"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              style={({ pressed }) => [
                styles.clearButton,
                pressed && styles.clearButtonPressed,
              ]}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </Pressable>
          )}
        </View>

        {trimmedQuery.length > 0 && (
          <View style={styles.searchPreviewBox}>
            <Text style={styles.searchPreviewText}>
              Searching for: {trimmedQuery}
            </Text>
          </View>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          totalItems > 0 && styles.scrollContentWithBar,
        ]}>
        <Text style={styles.sectionTitle}>Shop by Category</Text>
        <Text style={styles.sectionIntro}>
          Everything you need for hostel life and lectures, loaded live from the
          CampusStore catalogue. Pick a category to start browsing.
        </Text>

        {loading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator size="small" color="#1f3a8a" />
            <Text style={styles.stateText}>Loading campus categories...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Unable to load categories</Text>
            <Text style={styles.errorText} accessibilityRole="alert">
              {error}
            </Text>
            <Pressable
              onPress={() => setAttempt((prev) => prev + 1)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.clearButtonPressed,
              ]}>
              <Text style={styles.retryButtonText}>Try Again</Text>
            </Pressable>
          </View>
        ) : categoryList.length === 0 ? (
          <View style={styles.stateBox}>
            <Text style={styles.emptyTitle}>No categories available</Text>
            <Text style={styles.stateText}>
              The live catalogue currently has zero categories. Check back soon.
            </Text>
          </View>
        ) : (
          <View style={styles.categoryGrid}>
            {categoryList.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onPress={handleCategoryPress}
              />
            ))}
          </View>
        )}
      </ScrollView>

      <FloatingCartBar bottomOffset={BottomTabInset} />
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
  accountButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#dbe4ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  accountHead: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#1f3a8a',
    marginBottom: 2,
  },
  accountBody: {
    width: 20,
    height: 9,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: '#1f3a8a',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  clearButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
    marginLeft: 8,
  },
  clearButtonPressed: {
    opacity: 0.7,
  },
  clearButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
  },
  searchPreviewBox: {
    marginTop: 10,
    backgroundColor: '#2948a3',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchPreviewText: {
    fontSize: 14,
    color: '#eef2ff',
    fontWeight: '500',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 32,
  },
  scrollContentWithBar: {
    paddingBottom: 32 + BottomTabInset + CART_BAR_SPACE,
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
    marginBottom: 18,
  },
  stateBox: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#111827',
  },
  stateText: {
    fontSize: 14,
    color: '#4b5563',
    textAlign: 'center',
  },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#991b1b',
    marginBottom: 6,
  },
  errorText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#7f1d1d',
  },
  retryButton: {
    alignSelf: 'flex-start',
    marginTop: 12,
    backgroundColor: '#1f3a8a',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
