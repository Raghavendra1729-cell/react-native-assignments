import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';

import { useCart } from '@/context/CartContext';
import { supabase } from '../../utils/supabase';

// Mounted once in the root layout. It draws nothing.
export function SessionWatcher() {
  const { clearCart } = useCart();
  const lastUserId = useRef<string | null>(null);

  // On a phone, refresh tokens only while the app is open. Browsers handle this themselves.
  useEffect(() => {
    const client = supabase;
    if (!client || Platform.OS === 'web') return;

    const update = (state: string | null | undefined) => {
      if (state === 'active') {
        void client.auth.startAutoRefresh();
      } else {
        void client.auth.stopAutoRefresh();
      }
    };

    update(AppState.currentState);
    const subscription = AppState.addEventListener('change', update);
    return () => subscription.remove();
  }, []);

  // When a signed-in user leaves (logout, expired session, other account) the basket goes too.
  // A guest who signs in keeps their basket.
  useEffect(() => {
    if (!supabase) return;

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user.id ?? null;
      if (lastUserId.current && lastUserId.current !== userId) {
        clearCart();
      }
      lastUserId.current = userId;
    });
    return () => data.subscription.unsubscribe();
  }, [clearCart]);

  return null;
}
