# CampusStore

CampusStore is a React Native + Expo Router mobile app for browsing everyday campus essentials. At **Assignment 7**, the PostgreSQL/Supabase catalogue is seeded with 6 original campus categories and 18 distinct products, along with SQL query exercises for filtering, searching, sorting, joining, aggregating, and performing a targeted image update. The mobile app remains on its Assignment 5 local arrays until Assignments 9-10.

## Milestone Progression

| Milestone | Tag | Summary |
| --- | --- | --- |
| **Assignments 1-5** | `assignment-1` .. `assignment-5` | Static Home -> Controlled search & `CategoryCard` grid -> Stack + Tabs + dynamic `[id]` route -> `ProductCard` -> 2-column `FlatList` + empty/invalid states. |
| **Assignment 6** | `assignment-6` | Relational schema (`public.category`, `public.products`), constraints, foreign keys, RLS enabled, `.env.example`. |
| **Assignment 7** | `assignment-7` | Idempotent seed script (`database/seed.sql`), SQL query exercises (`database/queries.sql`), and verified query outputs (`database/query_results.md`). |

## Assignment 7 - Seeded Campus Catalogue

- **6 original campus categories** and **18 distinct products** (all HTTPS Unsplash photos verified returning HTTP 200 `image/jpeg`):
  - **Stationery:** 5 products *(odd count)*
  - **Hostel Snacks:** 5 products *(odd count)*
  - **Study Gear:** 3 products *(odd count)*
  - **Bottles & Flasks:** 3 products *(odd count)*
  - **Room Essentials:** 2 products *(even count)*
  - **Campus Merch:** 0 products *(valid empty category for `LEFT JOIN` and later A10 empty-state testing)*
- **Dynamic foreign key resolution:** `database/seed.sql` joins against `public.category` by category name (`JOIN public.category AS c ON c.name = v.category_name`) rather than hardcoding IDs like `1, 2, 3`.
- **No duplicate seeds:** Combining a manual Table Editor insert (e.g. inserting `Stationery` first) with `database/seed.sql` skips existing rows via `ON CONFLICT (name) DO NOTHING` and `WHERE NOT EXISTS (...)`.

## SQL Files Included

- [`database/schema.sql`](database/schema.sql) - Table definitions, constraints, foreign key (`ON UPDATE CASCADE ON DELETE RESTRICT`), and RLS enabled.
- [`database/verify_constraints.sql`](database/verify_constraints.sql) - Controlled checks for unique, not-null, check, and FK constraints.
- [`database/seed.sql`](database/seed.sql) - 6 categories and 18 products with dynamic category ID resolution.
- [`database/queries.sql`](database/queries.sql) - All 7 SQL exercises (list all, filter by category, `ILIKE` search, `price < 100` & `ORDER BY price ASC`, `JOIN`, `LEFT JOIN` + `GROUP BY` counts, targeted `UPDATE` + verification).
- [`database/query_results.md`](database/query_results.md) - Verified PostgreSQL output for seeding, idempotency, and every query exercise.

## Run Locally

```bash
npm install
npx tsc --noEmit
npx expo start
```
