# CampusStore

CampusStore is a React Native app (Expo Router) for browsing campus essentials.

In Assignment 7 I filled the database with data and wrote SQL queries on it. The app still uses the local arrays from Assignment 5. It moves to live data in Assignments 9 and 10.

## Progress so far

| Assignment | What I did |
| --- | --- |
| 1 to 5 | Home screen, search preview, CategoryCard, tabs, dynamic category route, ProductCard, two-column FlatList |
| 6 | Tables `category` and `products` with constraints and RLS |
| 7 | Seed data and SQL query exercises (this one) |

## What is in the seed

6 categories and 18 products.

| Category | Products |
| --- | --- |
| Stationery | 5 |
| Hostel Snacks | 5 |
| Study Gear | 3 |
| Bottles & Flasks | 3 |
| Room Essentials | 2 |
| Campus Merch | 0 |

Four categories have an odd number of products, so I can test the odd-count grid later. Campus Merch is empty on purpose. I need an empty category for the empty state in Assignment 10 and for the `LEFT JOIN` count.

All images are Unsplash photos over HTTPS. Prices are numbers and the pack size is in `quantity` (for example "180 pages").

## Avoiding duplicates and fixed ids

- The seed does not type category ids. Each product joins to `category` on the category name, so it gets the real generated id.
- I added Stationery by hand in the Table Editor first, then ran the seed. `ON CONFLICT (name) DO NOTHING` and `WHERE NOT EXISTS` skip rows that already exist. Running the seed again adds nothing.
- Because that manual insert used up an id, the ids are 1, 3, 4, 5, 6, 7. This is why I never rely on ids being 1, 2, 3.

## Files

- [`database/schema.sql`](database/schema.sql) from Assignment 6
- [`database/verify_constraints.sql`](database/verify_constraints.sql) from Assignment 6
- [`database/seed.sql`](database/seed.sql) categories and products
- [`database/queries.sql`](database/queries.sql) the 7 exercises: list all, one category, `ILIKE` search, under Rs 100 and sort by price, `JOIN`, `LEFT JOIN` with `GROUP BY`, targeted `UPDATE`
- [`database/query_results.md`](database/query_results.md) the output of each one

## How to run it in Supabase

1. Run `schema.sql` in the SQL Editor if the tables are not there yet.
2. Optionally add one category in the Table Editor (I added Stationery).
3. Paste `seed.sql` and run it. The last two queries show 6 categories and 18 products.
4. Open `queries.sql` and run the queries one at a time. The Results tab shows the rows.

I did all of this on my own Supabase project, `campusstore`. I added `Stationery` in the Table Editor with the Insert row form (it got `id = 1`), then ran `seed.sql`. The first run printed `INSERT 0 5` and `INSERT 0 18`. The second run printed `INSERT 0 0` twice, so nothing was duplicated. The outputs in `query_results.md` are what my project returned. The ids in another project can differ if rows were inserted by hand.

The targeted update only changes the image of one product. It has a `WHERE` on name and category, and the `RETURNING` line shows that exactly one row changed.

## Run the app

```bash
npm install
npx tsc --noEmit
npx expo start
```

## Screenshots

| Manual insert of Stationery | Category table after the seed | Products table after the seed |
| --- | --- | --- |
| ![Table Editor insert](screenshots/table-editor-manual-insert.png) | ![Category table](screenshots/supabase-category-table.png) | ![Products table](screenshots/supabase-products-table.png) |

The first is the Insert row form in the Table Editor where I added Stationery by hand. The other two show the 6 categories (ids 1, 3, 4, 5, 6, 7) and the 18 products in my project after the seed.

## Demo

--video--
