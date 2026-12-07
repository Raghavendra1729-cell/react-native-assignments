# CampusStore

CampusStore is a React Native + Expo Router mobile app for browsing everyday campus essentials. At **Assignment 8**, the Supabase/PostgreSQL Data API is locked down to read-only access for `anon` and `authenticated` roles with Row Level Security policies, and verified via REST API / Postman requests before integrating the mobile SDK in Assignment 9.

## Milestone Progression

| Milestone | Tag | Summary |
| --- | --- | --- |
| **Assignments 1-5** | `assignment-1` .. `assignment-5` | Mobile browsing UI with local mock arrays, navigation, `CategoryCard`, `ProductCard`, and 2-column `FlatList`. |
| **Assignment 6** | `assignment-6` | PostgreSQL schema (`public.category`, `public.products`), constraints, foreign keys, RLS enabled, `.env.example`. |
| **Assignment 7** | `assignment-7` | Seeded 6 campus categories and 18 products (`database/seed.sql`) plus 7 SQL query exercises (`database/queries.sql`). |
| **Assignment 8** | `assignment-8` | Read-only role grants & RLS SELECT policies (`database/permissions.sql`), Postman collection, denied guest write & `is_available` visibility verification. |

## Assignment 8 - Securing & Testing the Data API

- **Privileges (`database/permissions.sql`):** Revoked all privileges from `PUBLIC`, `anon`, and `authenticated`, then granted `USAGE` on `public` and `SELECT` only on `public.category` and `public.products`.
- **RLS Policies:** Kept RLS enabled on both tables and added two clean `SELECT` policies (`"Anyone can read categories"` with `USING (true)` and `"Anyone can read available products"` with `USING (is_available = true)`), using `DROP POLICY IF EXISTS` to prevent duplicate policies.
- **Role-Level Check (`database/verify_permissions.sql`):** Verified under `SET LOCAL ROLE anon` that `SELECT` succeeds, `INSERT`/`UPDATE`/`DELETE` fail with `insufficient_privilege`, and toggling `is_available = false` hides a product from guest reads until restored.
- **Postman Collection (`postman/`):**
  - [`CampusStore_Data_API.postman_collection.json`](postman/CampusStore_Data_API.postman_collection.json)
  - [`CampusStore_Env.postman_environment.json`](postman/CampusStore_Env.postman_environment.json) *(blank placeholders - zero secrets committed)*
- **Full Security Explanation & Redacted Evidence:** See [`docs/api-verification-evidence.md`](docs/api-verification-evidence.md).

## Run Locally

```bash
npm install
npx tsc --noEmit
npx expo start
```
