# Assignment 6 - Schema and constraint test output

This is the output of `database/schema.sql` followed by `database/verify_constraints.sql`. I ran it on a local PostgreSQL. The same files can be pasted into the Supabase SQL Editor, and the results should look the same.

## 1. Tables and RLS (`pg_tables`)

```text
 tablename | rowsecurity 
-----------+-------------
 category  | t
 products  | t
(2 rows)
```

## 2. Policies (`pg_policies`)

```text
 schemaname | tablename | policyname 
------------+-----------+------------
(0 rows)
```

There are no policies yet. Read policies are added in Assignment 8.

## 3. Columns (`information_schema.columns`)

```text
 table_name | column_name  |        data_type         | is_nullable | column_default 
------------+--------------+--------------------------+-------------+----------------
 category   | id           | bigint                   | NO          | 
 category   | name         | text                     | NO          | 
 category   | image        | text                     | NO          | 
 category   | created_at   | timestamp with time zone | NO          | now()
 products   | id           | bigint                   | NO          | 
 products   | name         | text                     | NO          | 
 products   | category_id  | bigint                   | NO          | 
 products   | quantity     | text                     | NO          | 
 products   | price        | numeric                  | NO          | 
 products   | image        | text                     | NO          | 
 products   | stock        | integer                  | NO          | 0
 products   | is_available | boolean                  | NO          | true
 products   | created_at   | timestamp with time zone | NO          | now()
(13 rows)
```

## 4. Constraint tests (inside BEGIN and ROLLBACK)

```text
BEGIN
NOTICE:  PASS: Generated category id = 1
NOTICE:  PASS: Duplicate category name rejected (unique_violation)
NOTICE:  PASS: NULL category name rejected (not_null_violation)
NOTICE:  PASS: NULL product name rejected (not_null_violation)
NOTICE:  PASS: Negative price rejected (check_violation)
NOTICE:  PASS: Negative stock rejected (check_violation)
NOTICE:  PASS: Invalid category_id rejected (foreign_key_violation)
NOTICE:  PASS: Deleting referenced category blocked by ON DELETE RESTRICT
DO
ROLLBACK
```

Everything was rolled back, so both tables are still empty before the Assignment 7 seed.
