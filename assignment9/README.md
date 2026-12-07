# CampusStore

CampusStore is a React Native + Expo Router mobile app for browsing everyday campus essentials. At **Assignment 9**, the Expo app integrates `@supabase/supabase-js` and loads live categories from PostgreSQL/Supabase on `HomeScreen` (and `ExploreScreen`) with proper loading, error, missing-configuration, and empty-catalogue states.

## Milestone Progression

| Milestone | Tag | Summary |
| --- | --- | --- |
| **Assignments 1-5** | `assignment-1` .. `assignment-5` | Local CampusStore browsing UI, search preview, Stack + Tabs, dynamic `[id]` route, and 2-column `FlatList`. |
| **Assignment 6** | `assignment-6` | PostgreSQL schema (`public.category`, `public.products`), constraints, foreign keys, RLS enabled. |
| **Assignment 7** | `assignment-7` | Seeded 6 categories & 18 products (`database/seed.sql`) and SQL query exercises (`database/queries.sql`). |
| **Assignment 8** | `assignment-8` | Read-only grants & RLS SELECT policies (`database/permissions.sql`) + Postman / API security evidence. |
| **Assignment 9** | `assignment-9` | `@supabase/supabase-js` SDK, `utils/supabase.ts`, `src/types/category.ts`, live `HomeScreen` fetch with ID normalization and distinct async UI states. |

## Assignment 9 - What Changed

- **SDK & Client Module (`utils/supabase.ts`):** Added `@supabase/supabase-js` and created `utils/supabase.ts` reading `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` (publishable key only). If either env var is missing or blank, `supabase` exports `null` so screens show a clear setup message instead of crashing or silently falling back to mock arrays.
- **Separated `Category` Type (`src/types/category.ts`):** Moved `Category` out of `src/data/categories.ts` and updated `CategoryCard` to import from `@/types/category`.
- **Live `HomeScreen` Fetch (`src/app/(tabs)/index.tsx`):**
  - Uses `useState` + `useEffect(..., [])` to query `supabase.from('category').select('id,name,image').order('id', { ascending: true })`.
  - Guards against stale state updates on unmount with an `active` cleanup flag and handles unexpected network rejections with `try / catch`.
  - Normalizes numeric PostgreSQL `id` values to strings (`String(item.id)`) for Expo Router navigation.
  - Renders distinct loading, configuration/request error, empty-catalogue, and populated `CategoryCard` grid views while preserving the search preview, `Clear` button, tabs, and dynamic navigation.
- **Intermediate Checkpoint Note (`CategoryScreen`):** Per Assignment 9 guidelines, `src/app/category/[id].tsx` temporarily retains local product records under `src/data/` aligned to the seeded numeric category IDs (`'1'`-`'6'`). Assignment 10 removes `src/data/` completely and migrates `CategoryScreen` to live Supabase queries.

## Verification & Test Evidence

1. **Live Category Load (`HomeScreen` & `ExploreScreen`):** With `.env` configured, `HomeScreen` fetches all 6 seeded categories (`Stationery`, `Hostel Snacks`, `Study Gear`, `Bottles & Flasks`, `Room Essentials`, `Campus Merch`) from Supabase/PostgreSQL via `@supabase/supabase-js` and renders them with `CategoryCard`.
2. **Live Database Edit Check:** Updating a category row in the database and remounting `HomeScreen` reflects the updated label/image without changing app source code.
3. **Missing `.env` Configuration & Request Error:** Running Expo without `.env` renders the readable error card (`"Unable to load categories - Supabase is not configured..."`) with zero crashes and no fallback to local arrays. Failed HTTP/network reads surface the request error message in the same error card.
4. **Empty Catalogue Path:** Verified empty array responses (`[]`) render the dedicated `"No categories available"` state rather than a blank screen or hardcoded cards.
5. **Regression Checks:** Controlled search (`Searching for: ...`), `Clear` button, `Home` / `Explore` tabs, tapping matched categories (`1`-`6`) into `CategoryScreen`, and the placeholder `ADD` alert all remain functional.
6. **TypeScript & Hygiene:** `npx tsc --noEmit` passes with 0 errors; `.env` is gitignored and never committed.

## Screenshots

| Live Home Categories | Missing `.env` Config Error |
| --- | --- |
| ![Live Home Categories](screenshots/home-live.png) | ![Missing Config Error](screenshots/home-config-error.png) |

## Environment Setup

```bash
cp .env.example .env
# Add your project URL and publishable key inside .env (never commit .env)
npm install
npx tsc --noEmit
npx expo start -c
```
