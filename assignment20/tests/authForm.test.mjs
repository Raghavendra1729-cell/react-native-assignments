import assert from 'node:assert/strict';
import { test } from 'node:test';

import { cleanFields, validateAuthForm } from '../src/utils/authForm.ts';

const good = {
  fullName: 'Test Student',
  email: 'student@example.com',
  password: 'pass word 1',
  confirmPassword: 'pass word 1',
};

test('a complete signup form has no errors', () => {
  assert.deepEqual(validateAuthForm('signup', good), {});
});

test('blank signup reports all four fields', () => {
  const blank = { fullName: ' ', email: ' ', password: '', confirmPassword: '' };
  assert.deepEqual(Object.keys(validateAuthForm('signup', blank)).sort(), [
    'confirmPassword',
    'email',
    'fullName',
    'password',
  ]);
});

test('malformed emails are blocked', () => {
  for (const email of ['student', 'a@b', '@example.com', 'a b@example.com', 'a@.com', 'a@b..com']) {
    assert.ok(validateAuthForm('signin', { ...good, email }).email, email);
  }
});

test('signup needs 8 characters and a match, 7 is too short', () => {
  const short = { ...good, password: '1234567', confirmPassword: '1234567' };
  assert.ok(validateAuthForm('signup', short).password);
  const exact = { ...good, password: '12345678', confirmPassword: '12345678' };
  assert.deepEqual(validateAuthForm('signup', exact), {});
  assert.ok(
    validateAuthForm('signup', { ...good, confirmPassword: 'other' }).confirmPassword
  );
});

test('sign-in only needs email and password', () => {
  const fields = { ...good, fullName: '', password: 'short', confirmPassword: '' };
  assert.deepEqual(validateAuthForm('signin', fields), {});
});

test('name and email are trimmed, the password is not', () => {
  const cleaned = cleanFields({
    ...good,
    fullName: '  Test Student ',
    email: ' student@example.com ',
    password: ' spaces kept ',
  });
  assert.equal(cleaned.fullName, 'Test Student');
  assert.equal(cleaned.email, 'student@example.com');
  assert.equal(cleaned.password, ' spaces kept ');
});
