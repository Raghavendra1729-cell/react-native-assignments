-- Assignment 8: Role-level runtime verification for anon read-only access and RLS

-- 1. Confirm anon can read all categories and available products, and cannot write
DO $$
DECLARE
  cat_count integer;
  prod_count integer;
  hidden_prod_count integer;
  target_id bigint;
  price_before numeric(10, 2);
  price_after numeric(10, 2);
BEGIN
  SELECT id, price INTO target_id, price_before
  FROM public.products
  WHERE name = 'Spiral Ruled Notebook'
  LIMIT 1;

  -- Check normal anon reads
  SET LOCAL ROLE anon;
  SELECT COUNT(*) INTO cat_count FROM public.category;
  SELECT COUNT(*) INTO prod_count FROM public.products;
  RAISE NOTICE 'PASS [anon SELECT]: categories = %, visible products = %', cat_count, prod_count;

  -- Attempt a no-op UPDATE as anon (must fail with insufficient_privilege)
  BEGIN
    UPDATE public.products SET price = price WHERE id = target_id;
    RAISE EXCEPTION 'FAIL: anon UPDATE was allowed';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE NOTICE 'PASS [anon UPDATE denied]: insufficient_privilege on public.products';
  END;

  -- Attempt an INSERT as anon (must fail with insufficient_privilege)
  BEGIN
    INSERT INTO public.category (name, image)
    VALUES ('Unauthorized Category', 'https://example.com/nope.jpg');
    RAISE EXCEPTION 'FAIL: anon INSERT was allowed';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE NOTICE 'PASS [anon INSERT denied]: insufficient_privilege on public.category';
  END;

  -- Attempt a DELETE as anon (must fail with insufficient_privilege)
  BEGIN
    DELETE FROM public.products WHERE id = target_id;
    RAISE EXCEPTION 'FAIL: anon DELETE was allowed';
  EXCEPTION WHEN insufficient_privilege THEN
    RAISE NOTICE 'PASS [anon DELETE denied]: insufficient_privilege on public.products';
  END;

  RESET ROLE;

  -- Verify price did not change
  SELECT price INTO price_after FROM public.products WHERE id = target_id;
  IF price_before <> price_after THEN
    RAISE EXCEPTION 'FAIL: price changed unexpectedly';
  END IF;
  RAISE NOTICE 'PASS [integrity]: product id=% price remains %', target_id, price_after;

  -- Demonstrate RLS hiding an unavailable product from anon, then restore it
  UPDATE public.products SET is_available = false WHERE id = target_id;

  SET LOCAL ROLE anon;
  SELECT COUNT(*) INTO hidden_prod_count FROM public.products;
  IF hidden_prod_count <> prod_count - 1 THEN
    RAISE EXCEPTION 'FAIL: RLS did not hide unavailable product (expected %, got %)', prod_count - 1, hidden_prod_count;
  END IF;
  RAISE NOTICE 'PASS [RLS is_available=false]: anon visible products dropped from % to %', prod_count, hidden_prod_count;
  RESET ROLE;

  -- Restore product availability
  UPDATE public.products SET is_available = true WHERE id = target_id;
  RAISE NOTICE 'PASS [restored]: product id=% is_available set back to true', target_id;
END $$;
