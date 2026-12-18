# CampusStore

CampusStore is a React Native app (Expo Router) for browsing campus essentials like stationery, hostel snacks, study gear, bottles and room essentials. All categories and products now come live from a read-only Supabase / PostgreSQL database.

It is a browsing app only. The ADD button shows a placeholder alert. There is no cart, login or saved data.

## Architecture

```text
Expo app
  utils/supabase.ts          client built from EXPO_PUBLIC_ env vars
    -> HTTPS Data API        /rest/v1/category and /rest/v1/products
      -> PostgreSQL          SELECT grants for anon and authenticated, plus RLS policies

Home (tabs/index.tsx)        loads categories, shows CategoryCard grid
  tap a card -> /category/[id]
    Promise.all([ category by id (maybeSingle), products with eq(category_id) ])
      loading           spinner
      request error     error box with message
      unknown id        "Category not found"
      no products       empty message
      products          two-column FlatList of ProductCard (ADD shows an alert)
```

## Progress (Assignments 1 to 10)

| Assignment | What I did |
| --- | --- |
| 1 | Static Home screen: SafeAreaView, header row, search box, ScrollView |
| 2 | Controlled search with Clear button and preview, typed categories, CategoryCard grid |
| 3 | Stack and Tabs, dynamic `category/[id]` route, not-found screen |
| 4 | Typed products, ProductCard, ADD alert |
| 5 | Two-column FlatList with header and empty component |
| 6 | Tables `category` and `products`, constraints, RLS on |
| 7 | Seed data (6 categories, 18 products) and 7 SQL exercises |
| 8 | Read-only grants, SELECT policies, Postman tests |
| 9 | Supabase SDK and live categories on Home |
| 10 | Live products on the category screen, `src/data/` removed |

## What I did in this assignment

- `src/types/product.ts` has `id`, `name`, `image`, `category_id`, `quantity` and `price`. I use `category_id` everywhere instead of `categoryId`.
- `src/app/category/[id].tsx` reads the route id and asks Supabase for the category (`maybeSingle`) and its products (`eq('category_id', id)`) at the same time with `Promise.all`. The filtering happens in the database.
- The effect depends on `[id]`, so it runs again when the id changes. At the start it clears the old category and products. An `active` flag in the cleanup ignores a response that arrives after the screen left or the id changed.
- Ids are converted with `String(...)` and price with `Number(...)`.
- Four different screens: loading, request error, category not found, and a real category with no products.
- If the route id is not a number, it shows "Category not found" without calling the database. A number that matches no row also shows "Category not found".
- The grid is a two-column FlatList with `keyExtractor`, a header with the category name and the real product count, and an empty component. For an odd number of products I add one empty cell that exists only in the list data, so the last card keeps the same width. It is not a database row and it is not counted in the header.
- I deleted `src/data/`. Nothing in the app imports it.
- The ADD button on a product still shows an alert with the product name and price. It does not write anything.

## Folder structure

```text
database/       schema.sql, verify_constraints.sql, constraint_results.md,
                seed.sql, queries.sql, query_results.md,
                permissions.sql, verify_permissions.sql
docs/           api-verification-evidence.md
postman/        collection and environment template
screenshots/    app screenshots used below
utils/          supabase.ts
src/app/        _layout.tsx, (tabs)/index.tsx, (tabs)/explore.tsx, category/[id].tsx
src/components/ CategoryCard.tsx, ProductCard.tsx
src/types/      category.ts, product.ts
```

## Schema

One category has many products. Each product has one `category_id` that points to an existing category.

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

The foreign key is `ON UPDATE CASCADE ON DELETE RESTRICT`. A category that still has products cannot be deleted.

```ts
export type Category = { id: string; name: string; image: string };

export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number;
};
```

## Security model

1. The `public` schema is exposed in the Data API settings. I exposed `category` and `products` with the dashboard's "Exposed tables" control. That granted SELECT, INSERT, UPDATE and DELETE to `anon` and `authenticated`, so I ran `permissions.sql` again. It revokes everything and grants only SELECT. After that the dashboard labels the tables "API DISABLED" / "custom Data API permissions", but GET requests with the publishable key still work (see the 200 responses in `docs/api-verification-evidence.md`).
2. `anon` and `authenticated` have SELECT only. INSERT, UPDATE and DELETE are not granted (`database/permissions.sql`).
3. RLS is on for both tables. Categories can all be read. Products can be read only if `is_available = true`. There are no write policies.
4. The app has only the project URL and the publishable key. The database password and secret / service_role key are never in the app or in git.
5. I tested this with the guest key in Postman. A PATCH on a price returned HTTP 401 with code `42501` and the price stayed the same. See `docs/api-verification-evidence.md`.

## Setup

1. I made my own Supabase project, `campusstore`. In its SQL Editor I ran `database/schema.sql`, then `database/seed.sql`, then `database/permissions.sql`.
2. Copy the env file and fill in your own values:
   ```bash
   cp .env.example .env
   ```
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=your_publishable_key
   ```
3. Install, type-check and start. The `-c` clears the Metro cache, which is needed after changing `.env`.
   ```bash
   npm install
   npx tsc --noEmit
   npx expo start -c
   ```

## Images and network

The 24 seeded images are Unsplash URLs. Third-party image hosts can be slow or blocked on campus Wi-Fi. If an image fails to load, `CategoryCard` and `ProductCard` show the first letters of the name on a coloured tile, so the layout does not break. I did not use Supabase Storage because it is outside this week's scope.

## Test scenarios

1. Database: `verify_constraints.sql` (negative price, negative stock, duplicate name, null, bad foreign key, delete with products), the seed run twice, the query exercises, and `verify_permissions.sql` (anon can read, write fails with `42501`, `is_available = false` hides a product). I ran all of these on my Supabase project. The outputs are in `database/` and `docs/`.
2. Home loads the 6 categories, and search preview and Clear still work.
3. Stationery has 5 products. The header says "5 items available" and all five cards have the same width.
4. Live update test. In Supabase I changed the price of product 2 (Spiral Ruled Notebook) from 65 to 69 and inserted a new product, "Exam Pad Clipboard" (A4 board, Rs 79), into Stationery. When I reopened the category, it showed the new price and the new product, with no code change. Then I reverted both changes.
5. ADD on Spiral Ruled Notebook shows "Cart Coming Soon" with the name and price (`add-alert.png`).
6. Campus Merch has no products. It shows "0 items available" and the "No products in Campus Merch yet" message.
7. `/category/999` shows "Category not found" with a Back to Home button.
8. Switching between categories, using Back and using the tabs works, and the previous category data is cleared when the id changes.
9. With no `.env`, Home shows the setup error and does not crash or use fake data.
10. `npx tsc --noEmit` passes, and nothing refers to `src/data/`.

## Screenshots

| Live Home | Stationery, 5 products | ADD alert |
| --- | --- | --- |
| ![Live Home](screenshots/home-live.png) | ![Stationery](screenshots/category-stationery-odd-grid.png) | ![ADD alert](screenshots/add-alert.png) |

| After editing the database | Empty category (Campus Merch) | Unknown id |
| --- | --- | --- |
| ![Live update](screenshots/category-live-update.png) | ![Empty category](screenshots/category-empty-live.png) | ![Not found](screenshots/category-not-found-live.png) |

| Explore tab | No .env |
| --- | --- |
| ![Explore](screenshots/explore-live.png) | ![Config error](screenshots/home-config-error.png) |

The live update one is Stationery after I changed the notebook price to 69 and added the Exam Pad Clipboard in Supabase. I reverted both afterwards.

## Viva answers

1. Why a hosted database and not bundled arrays? The shop can change the catalogue in one place and every phone sees it without a new app build. With arrays I would have to rebuild and release the app for every price change.
2. Supabase vs PostgreSQL? PostgreSQL is the database. Supabase is a hosted service that runs Postgres and adds the Data API, auth, the dashboard and storage around it.
3. How do primary and foreign keys protect the data? The primary key makes every row unique. The foreign key means a product must point to a category that exists, and `ON DELETE RESTRICT` stops me deleting a category that still has products. So there are no orphan products.
4. Why numeric price and text quantity? Price is used for maths and sorting, and numeric is exact. Quantity is a description like "750 ml" or "Set of 5", so text fits. Stock count is a separate integer column.
5. Grant vs RLS policy? A grant says which operations a role may run on a table at all. A policy says which rows that role can touch. Both must allow it.
6. Why is the publishable key fine in the app? It only identifies the project and runs as `anon`, which has SELECT only. Even if someone copies it, they can do only what the grants and policies allow.
7. Why test with the guest key and not the secret key? The secret key skips RLS and the limits, so it would succeed at everything and prove nothing. The guest key is what real users have.
8. Why does a SQL Editor query not prove public API access? The editor runs as a powerful database role. The public API runs as `anon`. Only a request with the guest key shows what the public can really do.
9. What does the dependency array of useEffect control? When the effect runs again. `[]` runs once on mount. `[id]` runs again every time the route id changes.
10. `eq` and `maybeSingle` vs local `filter` and `find`? `eq` filters inside the database, so only matching rows are sent over the network. `maybeSingle` returns one row or `null` and does not throw when nothing matches. `filter` and `find` work on data that is already in memory.
11. Why change ids to strings? The database gives bigint numbers, but router params are strings. Using strings everywhere makes the comparison and navigation consistent.
12. How does Promise.all help? The category request and the products request do not depend on each other, so they run at the same time. The screen waits for the slower one, not for both one after another.
13. Why four separate states? They mean different things to the user. Loading means wait. An error means the request failed and they can retry. Empty means the category is real but has no products. Not found means the id does not exist. One message for all of them would mislead.
14. Why is the empty grid cell only in the UI? It is there only to keep the last card the same width. If I added it to the database it would be a fake product that shows up in other places and in counts.
15. Does ADD write to the database? No. It only shows an alert. The anon role cannot write anyway.

## Demo

--video--
