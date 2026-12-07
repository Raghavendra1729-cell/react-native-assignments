# CampusStore

CampusStore is a React Native + Expo Router mobile app for browsing everyday campus essentials - stationery, hostel snacks, study gear, bottles & flasks, room essentials, and campus merch - powered by a live, read-only Supabase/PostgreSQL backend.

Built strictly within the Weeks 1-3 syllabus (core RN primitives, `SafeAreaView`, `StyleSheet` & Flexbox, `useState`, `useEffect`, Expo Router Stack + Tabs + dynamic `[id]` routes, two-column `FlatList` with layout-only odd-count padding, PostgreSQL schema/constraints/RLS/grants, and `@supabase/supabase-js`). This is a browsing catalogue only; tapping **ADD** shows a product-specific placeholder alert with no cart state, authentication, or persistence.

## Architecture

```text
React Native (Expo Router)
  └── utils/supabase.ts (@supabase/supabase-js + EXPO_PUBLIC env vars)
        └── HTTPS Data API (/rest/v1/category, /rest/v1/products)
              └── PostgreSQL (anon / authenticated SELECT grants + RLS policies)

HomeScreen (index.tsx) -> fetches live categories -> CategoryCard grid
  └── Tap card -> /category/[id]
        └── Promise.all([category maybeSingle, products eq(category_id)])
              ├── Loading state
              ├── Config / Request error state
              ├── Unknown ID -> 404 Category not found
              ├── Valid 0-item category -> ListEmptyComponent
              └── Populated category -> 2-column FlatList + ProductCard (ADD -> Alert)
```

## Milestone Progression (Assignments 1-10)

| Milestone | Tag | Summary |
| --- | --- | --- |
| **Assignment 1** | `assignment-1` | Static CampusStore Home shell with `SafeAreaView`, Flexbox header row, search `TextInput`, and `ScrollView` intro. |
| **Assignment 2** | `assignment-2` | Controlled search (`useState`), conditional `Clear` button & preview, typed categories, reusable `CategoryCard`, 2-column grid, and alert. |
| **Assignment 3** | `assignment-3` | Root `Stack` + `(tabs)` navigation (`Home` / `Explore`), dynamic `src/app/category/[id].tsx`, `useLocalSearchParams`, and fallback not-found UI. |
| **Assignment 4** | `assignment-4` | Typed products linked by category ID, reusable `ProductCard` (`₹` price, quantity, 2-line name, `ADD` alert), and filtered listing. |
| **Assignment 5** | `assignment-5` | Two-column `FlatList` (`numColumns={2}`, `ListHeaderComponent`, `ListEmptyComponent`) and distinct empty vs. invalid-category views. |
| **Assignment 6** | `assignment-6` | PostgreSQL schema (`public.category`, `public.products`), identity PKs, FK (`ON UPDATE CASCADE ON DELETE RESTRICT`), nonnegative `CHECK`s, RLS enabled. |
| **Assignment 7** | `assignment-7` | Idempotent seed script (`database/seed.sql` - 6 categories, 18 products with odd counts 3 & 5) and 7 SQL query exercises (`database/queries.sql`). |
| **Assignment 8** | `assignment-8` | Read-only `anon`/`authenticated` `SELECT` grants, RLS policies (`is_available = true`), Postman collection, and denied guest write verification. |
| **Assignment 9** | `assignment-9` | Installed `@supabase/supabase-js`, added `utils/supabase.ts` & `src/types/category.ts`, migrated `HomeScreen` to live Supabase categories with cleanup guard. |
| **Assignment 10** | `assignment-10` | Added `src/types/product.ts` (`category_id`), migrated `category/[id].tsx` to `Promise.all` + `maybeSingle` + `eq`, fixed odd-count grid with a layout-only empty cell, and removed `src/data/` completely. |

## Folder Structure

```text
campusstore-mobile/
├── database/
│   ├── schema.sql
│   ├── verify_constraints.sql
│   ├── constraint_results.md
│   ├── seed.sql
│   ├── queries.sql
│   ├── query_results.md
│   ├── permissions.sql
│   └── verify_permissions.sql
├── docs/
│   └── api-verification-evidence.md
├── postman/
│   ├── CampusStore_Data_API.postman_collection.json
│   └── CampusStore_Env.postman_environment.json
├── screenshots/
│   ├── home-live.png
│   ├── category-stationery-odd-grid.png
│   ├── category-empty-live.png
│   ├── category-not-found-live.png
│   ├── explore-live.png
│   └── home-config-error.png
├── utils/
│   └── supabase.ts
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx
│   │   │   ├── index.tsx
│   │   │   └── explore.tsx
│   │   └── category/
│   │       └── [id].tsx
│   ├── components/
│   │   ├── CategoryCard.tsx
│   │   └── ProductCard.tsx
│   └── types/
│       ├── category.ts
│       └── product.ts
├── .env.example
├── .gitignore
├── app.json
├── package.json
└── tsconfig.json
```

## Database Schema & Relationship

Each category can contain many products, and every product references one existing category via `products.category_id` (`ON UPDATE CASCADE ON DELETE RESTRICT`).

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCTS : contains
    CATEGORY {
        bigint id PK
        text name UK
        text image
        timestamptz created_at
    }
    PRODUCTS {
        bigint id PK
        bigint category_id FK
        text name
        text quantity
        numeric price
        text image
        integer stock
        boolean is_available
        timestamptz created_at
    }
```

### TypeScript Models (`src/types/`)

```ts
// src/types/category.ts
export type Category = {
  id: string;
  name: string;
  image: string;
};

// src/types/product.ts
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number;
};
```

Database numeric `bigint` IDs are normalized to strings (`String(...)`) for Expo Router dynamic params, and `numeric(10, 2)` prices are normalized with `Number(...)` so currency formatting (`₹`) stays in the UI layer.

## Security Model

1. **Table Exposure:** Only `public.category` and `public.products` are exposed through the Data API.
2. **Operation Privileges (`database/permissions.sql`):** `PUBLIC`, `anon`, and `authenticated` have all privileges revoked and are granted `SELECT` only (no `INSERT`, `UPDATE`, or `DELETE`).
3. **Row-Level Security (`RLS`):** Enabled on both tables. `category` permits `SELECT` (`USING (true)`); `products` permits `SELECT` only for available items (`USING (is_available = true)`).
4. **Client Keys:** Only the public `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (publishable key) are used in the mobile bundle. Database passwords, secret/service-role keys, and `.env` files are never committed.

## Setup Instructions

1. Run the SQL files in order inside your Supabase SQL Editor:
   - `database/schema.sql`
   - `database/seed.sql`
   - `database/permissions.sql`
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in your Supabase project URL and publishable key:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=your_publishable_key
   ```
3. Install dependencies, type-check, and start Expo (clear Metro cache after `.env` changes):
   ```bash
   npm install
   npx tsc --noEmit
   npx expo start -c
   ```

## Known Image URL & Network Notes

- All 24 seeded category and product photos use direct HTTPS Unsplash URLs verified returning HTTP `200` (`image/jpeg`).
- Because third-party image hosts can change or be unreachable on restricted campus Wi-Fi, both `CategoryCard` and `ProductCard` handle `Image` `onError` with a clean initials fallback tile so layouts never break. Owned file storage (Supabase Storage) is out of scope for Week 3.

## Verified Test Scenarios

1. **Database Constraints & Queries:** Verified `schema.sql`, `verify_constraints.sql` (negative price, negative stock, duplicate name, `NULL`, invalid FK, `ON DELETE RESTRICT`), `seed.sql` (idempotent 6 categories + 18 products), `queries.sql`, and `permissions.sql` (`anon` `SELECT` allowed, `INSERT`/`UPDATE`/`DELETE` denied with `42501`, `is_available = false` hidden via RLS).
2. **Live Home Screen (`390×844`):** Loads all 6 categories from the database (`Stationery`, `Hostel Snacks`, `Study Gear`, `Bottles & Flasks`, `Room Essentials`, `Campus Merch`) with search preview (`Searching for: notebooks`) and `Clear` button intact.
3. **Odd-Count Two-Column Grid (Stationery - 5 items):** Loads 5 products via `Promise.all` + `maybeSingle` + `eq`. Header shows `5 items available` (excluding the layout-only empty cell), and all 5 cards measure an identical `173px` width (`0px` stretch on the 5th card).
4. **Live Database Update & New Product Visibility:** Updated `Spiral Ruled Notebook` price from `65` to `75` in PostgreSQL, reopened Stationery, confirmed `₹75` rendered immediately without source edits, then restored `65`. Because every category open fetches fresh rows from PostgreSQL with zero local fallback, newly inserted available products also appear immediately on reopen.
5. **Placeholder `ADD` Alert:** Tapping `ADD` on `Spiral Ruled Notebook` displays `"Cart Coming Soon - Spiral Ruled Notebook (₹65) - cart is coming soon!"` with no cart state mutations.
6. **Valid Empty Category (`Campus Merch`):** Opening `Campus Merch` (generated ID `6` on a fresh batch seed, or `7` when preceded by a manual insert conflict as seen in `database/query_results.md`) renders `"0 items available"` and `ListEmptyComponent` (`"RESTOCKING - No products in Campus Merch yet"`).
7. **Unknown Category ID (`/category/999`):** Renders the distinct `"404 - Category not found"` screen with `"Back to Home"` and zero console errors.
8. **Category Switching, Tabs & Back Navigation:** Switching between `Home`, `Explore` quick-jump chips, and multiple categories resets stale state on every `[id]` change and navigates back cleanly.
9. **Missing `.env` Configuration:** Starting Expo without `.env` renders `"Unable to load categories - Supabase is not configured..."` cleanly without crashing or falling back to mock data.
10. **TypeScript & Cleanup Check:** `npx tsc --noEmit` passes with 0 errors and zero references to `src/data/` remain anywhere in the project.

## Screenshots

| Live Home | Odd-Count Grid (5 Stationery Items) | Valid Empty Category (`Campus Merch`) |
| --- | --- | --- |
| ![Live Home](screenshots/home-live.png) | ![Stationery Odd Grid](screenshots/category-stationery-odd-grid.png) | ![Empty Category](screenshots/category-empty-live.png) |

| Unknown Route (`/category/999`) | Missing `.env` Config State | Live Explore Tab |
| --- | --- | --- |
| ![Category Not Found](screenshots/category-not-found-live.png) | ![Missing Config Error](screenshots/home-config-error.png) | ![Explore Tab](screenshots/explore-live.png) |
