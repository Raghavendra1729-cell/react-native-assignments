import assert from 'node:assert/strict';
import { test } from 'node:test';

import { toProfile } from '../src/utils/profile.ts';

test('shows the name, email, initials and date of the user', () => {
  const profile = toProfile({
    email: 'asha@example.com',
    created_at: '2026-12-20T10:00:00Z',
    user_metadata: { full_name: 'Asha Test Rao' },
  });
  assert.deepEqual(profile, {
    fullName: 'Asha Test Rao',
    email: 'asha@example.com',
    initials: 'AR',
    memberSince: '20 Dec 2026',
  });
});

test('missing name and date use safe text', () => {
  const profile = toProfile({ email: 'asha@example.com' });
  assert.equal(profile.fullName, 'CampusStore student');
  assert.equal(profile.initials, 'AS');
  assert.equal(profile.memberSince, 'Not available');
});

test('a name that is not text, or a bad date, does not crash', () => {
  const profile = toProfile({
    created_at: 'not a date',
    user_metadata: { full_name: 42 },
  });
  assert.equal(profile.fullName, 'CampusStore student');
  assert.equal(profile.email, 'Not available');
  assert.equal(profile.memberSince, 'Not available');
});
