import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { readableAuthError } from '@/utils/authErrors';
import { toProfile, type Profile } from '@/utils/profile';
import { withTimeout } from '@/utils/withTimeout';
import { supabase } from '../../utils/supabase';

type ScreenState =
  | { status: 'checking' }
  | { status: 'not-configured' }
  | { status: 'expired' }
  | { status: 'error'; message: string }
  | { status: 'ready'; profile: Profile };

// The server answered and said no to this session. Anything else is a connection problem.
function isRejected(error: { name: string; status?: number }) {
  return (
    error.name === 'AuthSessionMissingError' ||
    (error.status !== undefined && error.status >= 400 && error.status < 500 && error.status !== 429)
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const [state, setState] = useState<ScreenState>({ status: 'checking' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // also wipes the old profile, so it can never show under a failed check
    setState({ status: 'checking' });

    async function loadProfile() {
      if (!supabase) {
        setState({ status: 'not-configured' });
        return;
      }

      try {
        const { data, error: sessionError } = await withTimeout(supabase.auth.getSession());
        if (!active) return;

        if (sessionError) {
          setState(
            isRejected(sessionError)
              ? { status: 'expired' }
              : { status: 'error', message: readableAuthError(sessionError) }
          );
          return;
        }
        if (!data.session) {
          router.replace('/signup');
          return;
        }

        // getSession only reads the device. getUser asks the server who this is.
        const { data: userData, error: userError } = await withTimeout(supabase.auth.getUser());
        if (!active) return;

        if (userError) {
          setState(
            isRejected(userError)
              ? { status: 'expired' }
              : { status: 'error', message: readableAuthError(userError) }
          );
          return;
        }
        setState({ status: 'ready', profile: toProfile(userData.user) });
      } catch (err) {
        if (active) setState({ status: 'error', message: readableAuthError(err) });
      }
    }

    void loadProfile();

    return () => {
      active = false;
    };
  }, [attempt, router]);

  const goHome = () => router.dismissTo('/');

  if (state.status === 'checking') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1f3a8a" />
        <Text style={styles.message}>Checking your account...</Text>
      </View>
    );
  }

  if (state.status !== 'ready') {
    const text = {
      'not-configured': {
        title: 'Supabase is not configured',
        message:
          'Copy .env.example to .env, add your project URL and publishable key, then restart Expo.',
      },
      expired: {
        title: 'Your session has ended',
        message: 'Sign in again to see your profile.',
      },
      error: {
        title: 'Could not load your profile',
        message: state.status === 'error' ? state.message : '',
      },
    }[state.status];

    return (
      <View style={styles.centered}>
        <Text style={styles.title}>{text.title}</Text>
        <Text style={styles.message} accessibilityRole="alert">
          {text.message}
        </Text>
        {state.status === 'error' && (
          <Pressable
            onPress={() => setAttempt((prev) => prev + 1)}
            accessibilityRole="button"
            style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Try Again</Text>
          </Pressable>
        )}
        {state.status === 'expired' && (
          <Pressable
            onPress={() => router.replace('/signup')}
            accessibilityRole="button"
            style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Sign In</Text>
          </Pressable>
        )}
        <Pressable
          onPress={goHome}
          accessibilityRole="button"
          style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>Back to Home</Text>
        </Pressable>
      </View>
    );
  }

  const { profile } = state;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatar}>
          <Text style={styles.initials}>{profile.initials}</Text>
        </View>
        <Text style={styles.title}>{profile.fullName}</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{profile.email}</Text>
          <Text style={styles.label}>Member since</Text>
          <Text style={styles.value}>{profile.memberSince}</Text>
        </View>

        <Pressable
          onPress={goHome}
          accessibilityRole="button"
          style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Continue Shopping</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#f4f6fb',
  },
  content: {
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#1f3a8a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  initials: {
    fontSize: 30,
    fontWeight: '800',
    color: '#ffffff',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4b5563',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  card: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    padding: 16,
    paddingTop: 4,
    marginVertical: 20,
  },
  label: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 12,
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginTop: 2,
  },
  primaryButton: {
    backgroundColor: '#1f3a8a',
    borderRadius: 10,
    paddingHorizontal: 22,
    paddingVertical: 12,
    marginBottom: 10,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ffffff',
  },
  secondaryButton: {
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1f3a8a',
  },
});
