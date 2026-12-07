# Assignment 6 - Verified Schema, RLS & Constraint Test Output

Output recorded after running `database/schema.sql` followed by `database/verify_constraints.sql`.

## 1. Tables & Row Level Security (`pg_tables`)

```text
 tablename | rowsecurity 
-----------+-------------
 category  | t
 products  | t
(2 rows)
```

## 2. Active Policies (`pg_policies`)

```text
 schemaname | tablename | policyname 
------------+-----------+------------
(0 rows)
```

No broad write policies exist at Assignment 6; read-only `SELECT` policies are configured in Assignment 8.

## 3. Columns & Nullability (`information_schema.columns`)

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

## 4. Controlled Constraint Verification (`BEGIN; ... ROLLBACK;`)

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

All test inserts were rolled back cleanly, leaving both tables empty and ready for Assignment 7 seeding.
