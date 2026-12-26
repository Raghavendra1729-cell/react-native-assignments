import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim();

// null when the env vars are missing, so screens can show a setup message instead of crashing
export const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: {
          // A phone has no localStorage, so the SDK needs AsyncStorage to keep the session.
          // On web I leave it out and the SDK uses localStorage by itself.
          ...(Platform.OS === 'web' ? {} : { storage: AsyncStorage }),
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;
