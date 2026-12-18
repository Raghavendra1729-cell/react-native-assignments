# CampusStore

CampusStore is a React Native app (Expo Router) for browsing campus essentials.

In Assignment 9 I connected the app to Supabase. The Home screen now loads its categories from the database. The category screen still uses the local product data for now. It moves to live data in Assignment 10.

## Progress so far

| Assignment | What I did |
| --- | --- |
| 1 to 5 | Home screen, search preview, tabs, category route, cards, FlatList (local data) |
| 6 | Tables and constraints |
| 7 | Seed data and SQL queries |
| 8 | Read-only API, grants, policies, Postman |
| 9 | Supabase SDK and live categories on Home (this one) |

## What changed in this assignment

- Installed `@supabase/supabase-js`.
- `utils/supabase.ts` creates the client from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`. It uses the publishable key only. If either value is empty, it exports `null`, and the screens show a readable setup message instead of crashing.
- `.env.example` has blank values and `.env` is in `.gitignore`.
- `Category` moved to `src/types/category.ts`.
- `src/app/(tabs)/index.tsx` (Home) fetches `id, name, image` from `category` inside `useEffect` with an empty dependency array, so it runs once when the screen mounts.
  - A flag called `active` is set to false in the cleanup function. If the screen unmounts before the request finishes, the result is ignored and no state is set.
  - The ids come from the database as numbers. I convert them with `String(...)` before storing them, because router params are strings.
  - The screen shows four cases: loading, an error message, an empty list ("No categories available"), and the CategoryCard grid.
  - The search preview, Clear button, tabs and navigation work as before.

## Known limitation (checkpoint)

`src/app/category/[id].tsx` still reads products from `src/data/`. I changed the ids in those local files to match my seeded category ids, which are 1, 3, 4, 5, 6 and 7 in my database. Because of that, tapping a live category opens the right local products. Campus Merch has no products. Assignment 10 removes `src/data/` and loads products from Supabase.

The category screen also still takes its title from the local A5 data until A10. So if I rename a category in Supabase, Home shows the new name but the category screen keeps the old title.

## Test scenarios

1. With `.env` filled in, Home shows the 6 categories from my database.
2. If I change a category name or image in the database and reopen Home, the new value shows without a code change. I renamed category id 4 to "Study Gear & Tech" in Supabase and reopened Home. It showed the new name. Then I renamed it back.
3. With no `.env`, Home shows "Unable to load categories" with the setup message. There is no crash and no fallback to local arrays.
4. A failed request shows its error message in the same box.
5. An empty result shows "No categories available". To test it, I temporarily dropped the category read policy so the API returned an empty list. Home showed the empty state (`home-empty.png`). Then I ran `permissions.sql` again to restore it.
6. Search preview, Clear, tabs, opening a category and the ADD alert still work.
7. `npx tsc --noEmit` passes.

## Screenshots

| Live Home | Category renamed in Supabase | Empty Home |
| --- | --- | --- |
| ![Live Home](screenshots/home-live.png) | ![Renamed category](screenshots/home-live-category-edit.png) | ![Empty Home](screenshots/home-empty.png) |

| Stationery | Empty category | Unknown id |
| --- | --- | --- |
| ![Stationery](screenshots/category-stationery.png) | ![Empty category](screenshots/category-empty.png) | ![Not found](screenshots/category-not-found.png) |

| Missing .env |
| --- |
| ![Missing config](screenshots/home-config-error.png) |

The category screens still use the local products in this assignment. The first row shows Home with the 6 live categories, Home after I renamed category 4 in Supabase, and Home with an empty result.

## Setup

```bash
cp .env.example .env
# put your project URL and publishable key in .env, never commit it
npm install
npx tsc --noEmit
npx expo start -c
```

The `-c` clears the Metro cache, which is needed after changing `.env`.

## Demo

--video--
