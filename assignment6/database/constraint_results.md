# Assignment 6 - Schema and constraint test output

I ran `database/schema.sql` and then `database/verify_constraints.sql` on my own Supabase project (`campusstore`, region ap-south-1). The output below is exactly what I got. I ran the verify file straight after the schema, before any data was added.

The schema run printed:

```text
CREATE TABLE
CREATE TABLE
ALTER TABLE
ALTER TABLE
```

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
psql:verify_constraints.sql:99: NOTICE:  PASS: Generated category id = 1
psql:verify_constraints.sql:99: NOTICE:  PASS: Duplicate category name rejected (unique_violation)
psql:verify_constraints.sql:99: NOTICE:  PASS: NULL category name rejected (not_null_violation)
psql:verify_constraints.sql:99: NOTICE:  PASS: NULL product name rejected (not_null_violation)
psql:verify_constraints.sql:99: NOTICE:  PASS: Negative price rejected (check_violation)
psql:verify_constraints.sql:99: NOTICE:  PASS: Negative stock rejected (check_violation)
psql:verify_constraints.sql:99: NOTICE:  PASS: Invalid category_id rejected (foreign_key_violation)
psql:verify_constraints.sql:99: NOTICE:  PASS: Deleting referenced category blocked by ON DELETE RESTRICT
DO
ROLLBACK
```

All 8 tests passed. Everything was rolled back, so both tables were still empty before I added any data in Assignment 7.
