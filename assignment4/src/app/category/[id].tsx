import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProductCard } from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { Product, products } from '@/data/products';

export default function CategoryDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const category = categories.find((item) => item.id === id);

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

  if (!category) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Category' }} />
        <View style={styles.centeredBox}>
          <Text style={styles.errorTitle}>Category not found</Text>
          <Text style={styles.errorMessage}>
            We could not find a campus category matching &ldquo;{id ?? 'unknown'}
            &rdquo;.
          </Text>
          <Pressable
            onPress={handleGoHome}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.buttonPressed,
            ]}>
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const categoryProducts = products.filter(
    (product) => product.categoryId === id
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}>
        <Text style={styles.categoryName}>{category.name}</Text>
        <Text style={styles.itemCount}>
          {categoryProducts.length}{' '}
          {categoryProducts.length === 1 ? 'item' : 'items'} available
        </Text>

        {categoryProducts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No products here yet</Text>
            <Text style={styles.emptyMessage}>
              New items for {category.name} are on the way. Check back soon!
            </Text>
          </View>
        ) : (
          <View style={styles.productList}>
            {categoryProducts.map((product) => (
              <View key={product.id} style={styles.productItem}>
                <ProductCard product={product} onAdd={handleAddProduct} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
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
    marginBottom: 16,
  },
  productList: {
    gap: 12,
  },
  productItem: {
    width: '100%',
  },
  emptyBox: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  emptyMessage: {
    fontSize: 14,
    lineHeight: 20,
    color: '#6b7280',
    textAlign: 'center',
  },
  centeredBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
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
  backButton: {
    backgroundColor: '#1f3a8a',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
});
