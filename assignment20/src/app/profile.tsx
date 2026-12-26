import type { AuthError } from '@supabase/supabase-js';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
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
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  // Goes up on every check and when the screen loses focus, so a late answer is ignored.
  const latestCheck = useRef(0);
  const focused = useRef(false);
  const logoutRunning = useRef(false);

  const checkSession = useCallback(async () => {
    latestCheck.current += 1;
    const thisCheck = latestCheck.current;
    const isStale = () => latestCheck.current !== thisCheck;

    // also wipes the old profile, so it can never show under a failed check
    setState({ status: 'checking' });
    setLogoutError('');

    if (!supabase) {
      setState({ status: 'not-configured' });
      return;
    }

    const showFailure = async (error: AuthError) => {
      if (!isRejected(error)) {
        setState({ status: 'error', message: readableAuthError(error) });
        return;
      }
      // the server refused this session, so do not keep it on the device
      await supabase?.auth.signOut({ scope: 'local' });
      if (!isStale()) setState({ status: 'expired' });
    };

    try {
      const { data, error: sessionError } = await withTimeout(supabase.auth.getSession());
      if (isStale()) return;
      if (sessionError) {
        await showFailure(sessionError);
        return;
      }
      if (!data.session) {
        router.replace('/signup');
        return;
      }

      // getSession only reads the device. getUser asks the server who this is.
      const { data: userData, error: userError } = await withTimeout(supabase.auth.getUser());
      if (isStale()) return;
      if (userError) {
        await showFailure(userError);
        return;
      }
      setState({ status: 'ready', profile: toProfile(userData.user) });
    } catch (err) {
      if (!isStale()) setState({ status: 'error', message: readableAuthError(err) });
    }
  }, [router]);

  // Runs every time the screen gets focus, so Back or a deep link is checked again.
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      void checkSession();
      return () => {
        focused.current = false;
        latestCheck.current += 1;
      };
    }, [checkSession])
  );

  // The session can also end somewhere else, like another browser tab or a refused refresh.
  // Then the name and email must not stay on the screen.
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== 'SIGNED_OUT' || logoutRunning.current) return;
      setState((prev) => (prev.status === 'ready' ? { status: 'expired' } : prev));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    if (!supabase || logoutRunning.current) return;
    logoutRunning.current = true;
    setLoggingOut(true);
    setLogoutError('');

    try {
      // local scope: only this device is signed out
      const { error } = await withTimeout(
        supabase.auth.signOut({ scope: 'local' })
      );

      if (error) {
        // Offline, the SDK removes the session here first and then reports that it could not
        // tell the server. So look at what is really stored before saying it failed.
        const { data } = await withTimeout(supabase.auth.getSession());
        if (data.session) {
          setLogoutError(`You are still signed in. ${readableAuthError(error)}`);
          return;
        }
      }

      setState({ status: 'checking' });
      if (focused.current) router.replace('/signup');
    } catch (err) {
      setLogoutError(`You are still signed in. ${readableAuthError(err)}`);
    } finally {
      logoutRunning.current = false;
      setLoggingOut(false);
    }
  };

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
            onPress={checkSession}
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

        {logoutError ? (
          <Text style={styles.logoutError} accessibilityRole="alert">
            {logoutError}
          </Text>
        ) : null}
        <Pressable
          onPress={handleLogout}
          disabled={loggingOut}
          accessibilityRole="button"
          accessibilityState={{ disabled: loggingOut, busy: loggingOut }}
          style={styles.secondaryButton}>
          <Text style={styles.logoutText}>
            {loggingOut ? 'Logging out...' : 'Log Out'}
          </Text>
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
  logoutError: {
    fontSize: 14,
    color: '#b91c1c',
    textAlign: 'center',
    marginTop: 6,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#b91c1c',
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
