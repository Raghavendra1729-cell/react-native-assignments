# Catalogue access check

Output of `npm run check:access`, run against a local Supabase with the schema, seed and permissions files from `database/`. `42501` is the PostgreSQL code for "permission denied".

```text
PASS  anon          read products    18 rows
PASS  anon          read categories  6 rows
PASS  anon          insert category  refused (42501)
PASS  anon          update price     refused (42501)
PASS  anon          delete product   refused (42501)
PASS  anon          data unchanged   
PASS  authenticated read products    18 rows
PASS  authenticated read categories  6 rows
PASS  authenticated insert category  refused (42501)
PASS  authenticated update price     refused (42501)
PASS  authenticated delete product   refused (42501)
PASS  authenticated data unchanged   

All checks passed
```
