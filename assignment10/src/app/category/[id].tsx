import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
import type { Category } from '@/types/category';
import type { Product } from '@/types/product';
import { supabase } from '../../../utils/supabase';

type GridCell = {
  key: string;
  product: Product | null;
};

export default function CategoryDetailScreen() {
  const router = useRouter();
  const { id: rawId } = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  const [category, setCategory] = useState<Category | undefined>(undefined);
  const [categoryProducts, setCategoryProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError('');
    setCategory(undefined);
    setCategoryProducts([]);

    async function loadCategoryData() {
      const client = supabase;
      if (!client) {
        setError(
          'Supabase is not configured. Copy .env.example to .env and add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY.'
        );
        setLoading(false);
        return;
      }

      const routeId = typeof id === 'string' ? id.trim() : '';
      if (!routeId || !/^\d+$/.test(routeId)) {
        // Non-numeric route params cannot match a bigint primary key; show not found cleanly.
        setLoading(false);
        return;
      }

      try {
        const [categoryResult, productResult] = await Promise.all([
          client
            .from('category')
            .select('id,name,image')
            .eq('id', routeId)
            .maybeSingle(),
          client
            .from('products')
            .select('id,name,image,category_id,quantity,price')
            .eq('category_id', routeId)
            .order('id', { ascending: true }),
        ]);

        if (!active) return;

        if (categoryResult.error) {
          setError(`Category: ${categoryResult.error.message}`);
        } else if (productResult.error) {
          setError(`Products: ${productResult.error.message}`);
        } else {
          const categoryRow = categoryResult.data;
          setCategory(
            categoryRow
              ? {
                  id: String(categoryRow.id),
                  name: categoryRow.name,
                  image: categoryRow.image,
                }
              : undefined
          );

          const normalizedProducts: Product[] = (productResult.data ?? []).map(
            (item) => ({
              id: String(item.id),
              name: item.name,
              image: item.image,
              category_id: String(item.category_id),
              quantity: item.quantity,
              price: Number(item.price),
            })
          );
          setCategoryProducts(normalizedProducts);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Unexpected network error.'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadCategoryData();

    return () => {
      active = false;
    };
  }, [id]);

  const handleGoHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleAddProduct = (product: Product) => {
    const title = 'Cart Coming Soon';
    const message = `${product.name} (₹${product.price}) — cart is coming soon!`;

    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Layout-only empty cell keeps the last card equal width on odd counts without faking DB data.
  const gridItems: GridCell[] = categoryProducts.map((product) => ({
    key: `product-${product.id}`,
    product,
  }));

  if (gridItems.length % 2 !== 0) {
    gridItems.push({ key: 'empty-column', product: null });
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {loading ? (
        <View style={styles.centeredBox}>
          <ActivityIndicator size="large" color="#1f3a8a" />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      ) : error ? (
        <View style={styles.centeredBox}>
          <View style={styles.errorBadge}>
            <Text style={styles.errorBadgeText}>ERROR</Text>
          </View>
          <Text style={styles.errorTitle}>Could not load catalogue</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <Pressable
            onPress={handleGoHome}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}>
            <Text style={styles.primaryButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      ) : !category ? (
        <View style={styles.centeredBox}>
          <View style={styles.errorBadge}>
            <Text style={styles.errorBadgeText}>404</Text>
          </View>
          <Text style={styles.errorTitle}>Category not found</Text>
          <Text style={styles.errorMessage}>
            No campus category matches ID &ldquo;{id ?? 'unknown'}&rdquo;. Check
            the route or return to Home to pick an available category.
          </Text>
          <Pressable
            onPress={handleGoHome}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
            ]}>
            <Text style={styles.primaryButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={gridItems}
          renderItem={({ item }) => (
            <View style={styles.cardSlot}>
              {item.product ? (
                <ProductCard product={item.product} onAdd={handleAddProduct} />
              ) : null}
            </View>
          )}
          keyExtractor={(item) => item.key}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <Text style={styles.categoryName}>{category.name}</Text>
              <Text style={styles.itemCount}>
                {categoryProducts.length}{' '}
                {categoryProducts.length === 1 ? 'item' : 'items'} available
              </Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyBadge}>RESTOCKING</Text>
              <Text style={styles.emptyTitle}>
                No products in {category.name} yet
              </Text>
              <Text style={styles.emptyMessage}>
                This category currently has zero available items in the
                catalogue. Check back soon or browse another campus category.
              </Text>
              <Pressable
                onPress={handleGoHome}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.secondaryButton,
                  pressed && styles.buttonPressed,
                ]}>
                <Text style={styles.secondaryButtonText}>
                  Browse Other Categories
                </Text>
              </Pressable>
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
    flexGrow: 1,
  },
  listHeader: {
    marginBottom: 16,
  },
  categoryName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#111827',
  },
  itemCount: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  columnWrapper: {
    gap: 12,
    marginBottom: 12,
  },
  cardSlot: {
    flex: 1,
    minWidth: 0,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#4b5563',
    fontWeight: '500',
  },
  emptyBox: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginTop: 8,
  },
  emptyBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1f3a8a',
    backgroundColor: '#e0e7ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 12,
    overflow: 'hidden',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    lineHeight: 21,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 18,
  },
  secondaryButton: {
    borderWidth: 1.5,
    borderColor: '#1f3a8a',
    backgroundColor: '#eef2ff',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1f3a8a',
  },
  centeredBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorBadge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 12,
  },
  errorBadgeText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#b91c1c',
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#b91c1c',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4b5563',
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
