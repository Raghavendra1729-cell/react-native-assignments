import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FormField } from '@/components/FormField';
import { readableAuthError } from '@/utils/authErrors';
import {
  cleanFields,
  emptyFields,
  validateAuthForm,
  type AuthErrors,
  type AuthFields,
  type AuthMode,
} from '@/utils/authForm';
import { supabase } from '../../utils/supabase';

export default function SignupScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>('signup');
  const [fields, setFields] = useState<AuthFields>(emptyFields);
  const [errors, setErrors] = useState<AuthErrors>({});
  const [notice, setNotice] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [pending, setPending] = useState(false);
  // state updates a moment late, so the ref is what stops a second quick tap
  const inFlight = useRef(false);
  // false after Back, so a late answer does not pull the shopper away from another screen
  const focused = useRef(false);

  const isSignup = mode === 'signup';

  // Someone who is already signed in has no use for this form.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      focused.current = true;
      supabase?.auth
        .getSession()
        .then(({ data }) => {
          if (active && data.session && !inFlight.current) router.replace('/profile');
        })
        .catch(() => {
          // could not read the session, so just show the form
        });
      return () => {
        active = false;
        focused.current = false;
      };
    }, [router])
  );

  const setField = (name: keyof AuthFields, value: string) => {
    setFields((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({
      ...prev,
      [name]: undefined,
      // a new password can also fix "The two passwords do not match."
      ...(name === 'password' ? { confirmPassword: undefined } : {}),
    }));
    setNotice('');
    setSubmitError('');
  };

  const switchMode = () => {
    setMode(isSignup ? 'signin' : 'signup');
    setFields((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    setErrors({});
    setNotice('');
    setSubmitError('');
  };

  const handleSubmit = async () => {
    if (inFlight.current) return;

    setNotice('');
    setSubmitError('');

    const found = validateAuthForm(mode, fields);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    if (!supabase) {
      setSubmitError(
        'Supabase is not configured. Copy .env.example to .env and add your project URL and key.'
      );
      return;
    }

    const { fullName, email, password } = cleanFields(fields);
    inFlight.current = true;
    setPending(true);

    try {
      const { data, error } = isSignup
        ? await supabase.auth.signUp({
            email,
            password,
            options: { data: { full_name: fullName } },
          })
        : await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        setSubmitError(readableAuthError(error));
        return;
      }

      setFields((prev) => ({ ...prev, password: '', confirmPassword: '' }));

      // A user without a session is not signed in, so the profile stays closed.
      if (!data.session) {
        setNotice(
          'Check your email to confirm this account, then sign in. You are not signed in yet.'
        );
        return;
      }

      if (focused.current) router.replace('/profile');
    } catch (err) {
      setSubmitError(readableAuthError(err));
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>
            {isSignup ? 'Create your account' : 'Welcome back'}
          </Text>
          <Text style={styles.subtitle}>
            You can browse and fill the cart without an account.
          </Text>

          {isSignup && (
            <FormField
              label="Full name"
              value={fields.fullName}
              onChangeText={(value) => setField('fullName', value)}
              error={errors.fullName}
              autoCapitalize="words"
              autoComplete="name"
            />
          )}
          <FormField
            label="Email"
            value={fields.email}
            onChangeText={(value) => setField('email', value)}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
          />
          <FormField
            label="Password"
            value={fields.password}
            onChangeText={(value) => setField('password', value)}
            error={errors.password}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
          />
          {isSignup && (
            <FormField
              label="Confirm password"
              value={fields.confirmPassword}
              onChangeText={(value) => setField('confirmPassword', value)}
              error={errors.confirmPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
            />
          )}

          {notice ? (
            <Text style={styles.notice} accessibilityLiveRegion="polite">
              {notice}
            </Text>
          ) : null}

          {submitError ? (
            <Text style={styles.submitError} accessibilityRole="alert">
              {submitError}
            </Text>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={pending}
            accessibilityRole="button"
            accessibilityState={{ disabled: pending, busy: pending }}
            style={({ pressed }) => [
              styles.primaryButton,
              (pressed || pending) && styles.pressed,
            ]}>
            {pending && <ActivityIndicator size="small" color="#ffffff" />}
            <Text style={styles.primaryButtonText}>
              {pending
                ? 'Please wait...'
                : isSignup
                  ? 'Create Account'
                  : 'Sign In'}
            </Text>
          </Pressable>

          <Pressable
            onPress={switchMode}
            disabled={pending}
            accessibilityRole="button"
            style={styles.linkButton}>
            <Text style={styles.linkText}>
              {isSignup
                ? 'Already have an account? Sign in'
                : 'New here? Create an account'}
            </Text>
          </Pressable>

          <View style={styles.divider} />
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            style={styles.linkButton}>
            <Text style={styles.linkText}>Back to shopping</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f6fb',
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#4b5563',
    marginTop: 4,
    marginBottom: 20,
  },
  notice: {
    fontSize: 14,
    lineHeight: 20,
    color: '#1e3a8a',
    backgroundColor: '#e0e7ff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    overflow: 'hidden',
  },
  submitError: {
    fontSize: 14,
    lineHeight: 20,
    color: '#991b1b',
    backgroundColor: '#fef2f2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    overflow: 'hidden',
  },
  primaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#1f3a8a',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  linkButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f3a8a',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 6,
  },
});
