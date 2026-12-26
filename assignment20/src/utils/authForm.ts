export type AuthMode = 'signup' | 'signin';

export type AuthFields = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthErrors = Partial<Record<keyof AuthFields, string>>;

export const emptyFields: AuthFields = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
};

// Something before @, something after it, and a dot in the domain. The real check is the server.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

// Name and email are trimmed. The password is left exactly as typed.
export function cleanFields(fields: AuthFields): AuthFields {
  return {
    ...fields,
    fullName: fields.fullName.trim(),
    email: fields.email.trim(),
  };
}

export function validateAuthForm(mode: AuthMode, fields: AuthFields): AuthErrors {
  const { fullName, email, password, confirmPassword } = cleanFields(fields);
  const errors: AuthErrors = {};

  if (!email) {
    errors.email = 'Enter your email.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email, like name@college.edu.';
  }

  if (!password) {
    errors.password = 'Enter your password.';
  }

  if (mode === 'signin') return errors;

  if (!fullName) {
    errors.fullName = 'Enter your full name.';
  }
  if (password && password.length < 8) {
    errors.password = 'Use at least 8 characters.';
  }
  if (!confirmPassword) {
    errors.confirmPassword = 'Type the password again.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'The two passwords do not match.';
  }

  return errors;
}
