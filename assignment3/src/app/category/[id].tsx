import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categories } from '@/data/categories';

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

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />
      <View style={styles.content}>
        <Text style={styles.categoryName}>{category.name}</Text>
        <View style={styles.placeholderCard}>
          <Text style={styles.placeholderTitle}>Products coming next</Text>
          <Text style={styles.placeholderText}>
            Campus catalog items for {category.name} will appear here in
            Assignment 4.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  content: {
    padding: 20,
  },
  categoryName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 14,
  },
  placeholderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  placeholderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f3a8a',
    marginBottom: 6,
  },
  placeholderText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4b5563',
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
