// Checks what a guest and a signed-in user can do with the catalogue.
// Every write here must be refused. Run it against a development project only,
// because it creates one throwaway account.
//
//   npm run check:access
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY?.trim();
if (!url || !key) {
  console.error('Fill in .env first (see .env.example).');
  process.exit(1);
}

let failed = 0;
function report(role, action, ok, detail) {
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${role.padEnd(13)} ${action.padEnd(16)} ${detail}`);
}

async function checkRole(role, client) {
  const before = await client.from('products').select('id,price').order('id');
  report(role, 'read products', !before.error && before.data.length > 0, `${before.data?.length ?? 0} rows`);

  const categories = await client.from('category').select('id');
  report(role, 'read categories', !categories.error && categories.data.length > 0, `${categories.data?.length ?? 0} rows`);
  if (before.error || !before.data.length) return;

  const target = before.data[0].id;
  const writes = {
    'insert category': client.from('category').insert({ name: 'Not allowed', image: 'x' }),
    'update price': client.from('products').update({ price: 1 }).eq('id', target),
    'delete product': client.from('products').delete().eq('id', target),
  };
  for (const [action, request] of Object.entries(writes)) {
    const { error } = await request;
    report(role, action, error?.code === '42501', error ? `refused (${error.code})` : 'was allowed');
  }

  const after = await client.from('products').select('id,price').order('id');
  report(role, 'data unchanged', JSON.stringify(after.data) === JSON.stringify(before.data), '');
}

const options = { auth: { persistSession: false } };
await checkRole('anon', createClient(url, key, options));

const member = createClient(url, key, options);
const { data, error } = await member.auth.signUp({
  email: `access-check-${Date.now()}@example.com`,
  password: crypto.randomUUID(),
});
if (error || !data.session) {
  console.error('Could not get a signed-in session:', error?.message ?? 'email confirmation is on');
  process.exit(1);
}
await checkRole('authenticated', member);

console.log(failed ? `\n${failed} checks failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
