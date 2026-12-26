import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { SessionWatcher } from '@/components/SessionWatcher';
import { CartProvider } from '@/context/CartContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <CartProvider>
        <SessionWatcher />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: '#1f3a8a' },
            headerTintColor: '#ffffff',
            headerTitleStyle: { fontWeight: '700' },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="category/[id]"
            options={{ title: 'Category', headerBackTitle: 'Home' }}
          />
          <Stack.Screen name="cart" options={{ title: 'My Cart' }} />
          <Stack.Screen name="signup" options={{ title: 'Account' }} />
          <Stack.Screen name="profile" options={{ title: 'My Profile' }} />
        </Stack>
      </CartProvider>
    </ThemeProvider>
  );
}
