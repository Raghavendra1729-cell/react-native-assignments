-- Controlled constraint & RLS verification script for Assignment 6.
-- Wraps test inserts inside an explicit rolled-back transaction so no test rows remain.

-- 1. Confirm tables exist and RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('category', 'products')
ORDER BY tablename;

-- 2. Confirm zero broad write policies exist at Assignment 6
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('category', 'products');

-- 3. Confirm columns, types, and nullability
SELECT table_name, column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name IN ('category', 'products')
ORDER BY table_name, ordinal_position;

-- 4. Controlled constraint checks inside an explicitly rolled-back transaction
BEGIN;

DO $$
DECLARE
  test_cat_id bigint;
BEGIN
  -- Valid category insert receives a generated identity ID
  INSERT INTO public.category (name, image)
  VALUES ('__constraint_test_cat__', 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400')
  RETURNING id INTO test_cat_id;
  RAISE NOTICE 'PASS: Generated category id = %', test_cat_id;

  -- Test A: Duplicate category name should fail UNIQUE
  BEGIN
    INSERT INTO public.category (name, image)
    VALUES ('__constraint_test_cat__', 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=400');
    RAISE EXCEPTION 'FAIL: Duplicate category name was allowed';
  EXCEPTION WHEN unique_violation THEN
    RAISE NOTICE 'PASS: Duplicate category name rejected (unique_violation)';
  END;

  -- Test B: NULL required fields should fail NOT NULL
  BEGIN
    INSERT INTO public.category (name, image) VALUES (NULL, 'https://example.com/img.jpg');
    RAISE EXCEPTION 'FAIL: NULL category name was allowed';
  EXCEPTION WHEN not_null_violation THEN
    RAISE NOTICE 'PASS: NULL category name rejected (not_null_violation)';
  END;

  BEGIN
    INSERT INTO public.products (name, category_id, quantity, price, image)
    VALUES (NULL, test_cat_id, '1 pc', 40.00, 'https://example.com/img.jpg');
    RAISE EXCEPTION 'FAIL: NULL product name was allowed';
  EXCEPTION WHEN not_null_violation THEN
    RAISE NOTICE 'PASS: NULL product name rejected (not_null_violation)';
  END;

  -- Test C: Negative product price should fail CHECK (price >= 0)
  BEGIN
    INSERT INTO public.products (name, category_id, quantity, price, image)
    VALUES ('Invalid Price Item', test_cat_id, '1 pc', -25.00, 'https://example.com/img.jpg');
    RAISE EXCEPTION 'FAIL: Negative price was allowed';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'PASS: Negative price rejected (check_violation)';
  END;

  -- Test D: Negative stock should fail CHECK (stock >= 0)
  BEGIN
    INSERT INTO public.products (name, category_id, quantity, price, image, stock)
    VALUES ('Invalid Stock Item', test_cat_id, '1 pc', 50.00, 'https://example.com/img.jpg', -3);
    RAISE EXCEPTION 'FAIL: Negative stock was allowed';
  EXCEPTION WHEN check_violation THEN
    RAISE NOTICE 'PASS: Negative stock rejected (check_violation)';
  END;

  -- Test E: Invalid foreign key category_id should fail FOREIGN KEY
  BEGIN
    INSERT INTO public.products (name, category_id, quantity, price, image)
    VALUES ('Orphan Product', 999999, '1 pc', 40.00, 'https://example.com/img.jpg');
    RAISE EXCEPTION 'FAIL: Invalid category_id was allowed';
  EXCEPTION WHEN foreign_key_violation THEN
    RAISE NOTICE 'PASS: Invalid category_id rejected (foreign_key_violation)';
  END;

  -- Test F: Deleting a category referenced by a product should fail ON DELETE RESTRICT
  INSERT INTO public.products (name, category_id, quantity, price, image)
  VALUES ('Linked Product', test_cat_id, '1 pc', 40.00, 'https://example.com/img.jpg');

  BEGIN
    DELETE FROM public.category WHERE id = test_cat_id;
    RAISE EXCEPTION 'FAIL: Deleting referenced category was allowed';
  EXCEPTION WHEN foreign_key_violation THEN
    RAISE NOTICE 'PASS: Deleting referenced category blocked by ON DELETE RESTRICT';
  END;
END $$;

ROLLBACK;
