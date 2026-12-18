# CampusStore

CampusStore is a React Native app (Expo Router) for browsing campus essentials like stationery, hostel snacks, study gear, bottles and room essentials.

In Assignment 6 I only built the database. The app still uses the local arrays from Assignment 5 and I did not touch it. The SQL is in the `database/` folder.

## Progress so far

| Assignment | What I did |
| --- | --- |
| 1 | Static Home screen with header, search box and ScrollView |
| 2 | Controlled search with a Clear button, typed categories, reusable CategoryCard |
| 3 | Stack and Tabs navigation, dynamic `category/[id]` route, not-found screen |
| 4 | Typed products, reusable ProductCard, ADD placeholder alert |
| 5 | Two-column FlatList with header and empty component |
| 6 | Supabase/PostgreSQL schema for categories and products (this one) |

## Database setup

- I made my own Supabase project, `campusstore`, for development. It is separate from the instructor's project.
- In the Data API settings only the `public` schema is used, and I expose tables one by one instead of automatically.
- Row Level Security is on for both tables. I did not write any policies yet, so the API client cannot read or write anything for now. Read access comes in Assignment 8.
- There are no passwords or secret keys in the repo. `.env.example` has blank values.

## How the two tables are related

One category can have many products. Each product belongs to exactly one category through `products.category_id`.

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

## Columns and constraints

`public.category`
- `id` is a bigint identity column and the primary key, so the database makes the number.
- `name` is text, not null and unique.
- `image` is text and not null.
- `created_at` defaults to `now()`.

`public.products`
- `id` is a bigint identity primary key.
- `name`, `quantity` and `image` are text and not null.
- `category_id` is not null and references `category(id)`.
- `price` is `numeric(10, 2)` with `CHECK (price >= 0)`.
- `stock` is an integer, default 0, with `CHECK (stock >= 0)`.
- `is_available` is a boolean, default true.
- `created_at` defaults to `now()`.

Why I chose these:
- The foreign key uses `ON DELETE RESTRICT`. If I try to delete a category that still has products, Postgres refuses, so no product is left pointing at a missing category.
- `ON UPDATE CASCADE` keeps products correct if a category id ever changes.
- Price is numeric because money should not be stored as text or a float. The rupee sign is added only in the app.
- Quantity is text because it is a pack description such as "180 pages" or "750 ml". The number of items in stock is the separate `stock` column.

## How to run it in Supabase

1. Open the project and go to Settings, then Data API. Check that the `public` schema is exposed and automatic exposure of new tables is off.
2. Open the SQL Editor, paste `database/schema.sql` and click Run. Run it only once. It uses `IF NOT EXISTS`, so running it again does not break anything.
3. Paste `database/verify_constraints.sql` and click Run. The Results tab shows the table and column checks. The PASS lines are notices. They print in psql. If the SQL Editor does not show notices, a failed test still stops the script with an error, so a clean run means every test passed.
4. Open Table Editor and Database, then Policies. Both tables should show RLS enabled and no policies.

## What the verification script checks

It inserts test rows inside a transaction and rolls everything back at the end, so no test data stays in the tables.

- Both tables exist and `rowsecurity` is true.
- The policy list is empty.
- A valid category gets an id by itself.
- A duplicate category name is rejected (unique violation).
- A null category name or product name is rejected (not null violation).
- A negative price (-25.00) is rejected (check violation).
- A negative stock (-3) is rejected (check violation).
- A category_id that does not exist (999999) is rejected (foreign key violation).
- Deleting a category that has a product is blocked by `ON DELETE RESTRICT`.

I ran both scripts on my own Supabase project, `campusstore` (region ap-south-1). I ran the verify script right after the schema, before any data was added, and all 8 constraint tests printed PASS. The table, RLS, policy and column checks also showed what I expected (both tables with RLS on, no policies, 13 columns). The output is saved in [`database/constraint_results.md`](database/constraint_results.md).

## Run the app

```bash
npm install
npx tsc --noEmit
npx expo start
```

## Screenshots

![Data API settings](screenshots/supabase-data-api-settings.png)
![RLS enabled](screenshots/supabase-rls-enabled.png)
![Products table](screenshots/supabase-products-table.png)

The first one is the Data API settings of my `campusstore` project. I took the last two later, after I had added the data in Assignment 7 and the policies in Assignment 8. So the RLS screenshot can show policies and the products table shows rows that Assignment 6 itself did not add. In Assignment 6 the tables were empty and had no policies.

## Demo

--video--
