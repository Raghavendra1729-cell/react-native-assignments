import { readableError } from '@/utils/errors';

// Short messages for the auth codes a student can really run into.
const MESSAGES: Record<string, string> = {
  invalid_credentials: 'Wrong email or password.',
  user_already_exists: 'This email already has an account. Try signing in.',
  email_exists: 'This email already has an account. Try signing in.',
  weak_password: 'This password is too weak. Try a longer one.',
  email_address_invalid: 'This email address was not accepted.',
  email_not_confirmed: 'Confirm your email first, then sign in.',
  signup_disabled: 'New accounts are turned off right now.',
  over_request_rate_limit: 'Too many tries. Wait a minute and try again.',
};

export function readableAuthError(error: unknown): string {
  if (error && typeof error === 'object') {
    if ('code' in error && typeof error.code === 'string' && MESSAGES[error.code]) {
      return MESSAGES[error.code];
    }
    // supabase-js uses this name when the request never got a proper answer
    if ('name' in error && error.name === 'AuthRetryableFetchError') {
      return 'Could not reach the account server. Check your internet and try again.';
    }
  }
  return readableError(error);
}
