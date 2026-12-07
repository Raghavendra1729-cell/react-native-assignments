-- Assignment 8: Configure read-only Data API grants and RLS SELECT policies
-- Run in the Supabase SQL Editor after schema.sql and seed.sql.

-- 1. Lock down table privileges so client roles are strictly read-only
REVOKE ALL PRIVILEGES ON TABLE public.category, public.products
FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON TABLE public.category, public.products TO anon, authenticated;

-- 2. Keep Row Level Security enabled on both catalogue tables
ALTER TABLE public.category ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 3. Replace policies cleanly (avoids duplicate permissive policies on reruns)
DROP POLICY IF EXISTS "Anyone can read categories" ON public.category;
DROP POLICY IF EXISTS "Anyone can read available products" ON public.products;

CREATE POLICY "Anyone can read categories"
  ON public.category
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can read available products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (is_available = true);

-- 4. Verify RLS status, active policies, and exact table privileges
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('category', 'products')
ORDER BY tablename;

SELECT tablename, policyname, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('category', 'products')
ORDER BY tablename, policyname;

SELECT
  role_name,
  table_name,
  has_table_privilege(role_name, table_name, 'SELECT') AS can_read,
  has_table_privilege(role_name, table_name, 'INSERT') AS can_insert,
  has_table_privilege(role_name, table_name, 'UPDATE') AS can_update,
  has_table_privilege(role_name, table_name, 'DELETE') AS can_delete
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (VALUES ('public.category'), ('public.products')) AS t(table_name)
ORDER BY role_name, table_name;
