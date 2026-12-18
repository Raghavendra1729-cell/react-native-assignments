# CampusStore

CampusStore is a React Native app (Expo Router) for browsing campus essentials.

In Assignment 8 I made the Data API read-only and tested it with Postman. The mobile app does not use Supabase yet. That is Assignment 9.

## Progress so far

| Assignment | What I did |
| --- | --- |
| 1 to 5 | Home screen, search preview, tabs, category route, cards, FlatList (local data) |
| 6 | Tables and constraints, RLS on |
| 7 | Seed data and SQL queries |
| 8 | Read-only grants, SELECT policies, Postman tests (this one) |

## What I set up

- `database/permissions.sql` removes all privileges from `PUBLIC`, `anon` and `authenticated` on the two tables. Then it gives back `USAGE` on the `public` schema and `SELECT` on `category` and `products`. There is no INSERT, UPDATE or DELETE for the client roles.
- RLS stays on. There are two SELECT policies. Categories are readable by everyone. Products are readable only when `is_available = true`. I used `DROP POLICY IF EXISTS` first so running the file twice does not create duplicates.
- `database/verify_permissions.sql` switches to the `anon` role and checks that reads work, that INSERT, UPDATE and DELETE fail with `insufficient_privilege`, that the price did not change, and that setting `is_available = false` hides the product. It then puts it back.
- The project URL and publishable key are on the Supabase Settings, API page. Only these two go in the client. The database password and the secret / service_role key never go in the app, Postman or git, because they skip RLS.

## Exposure, grants and policies

These are separate things.
- Exposure: which tables the API serves at all.
- Grants: which operations a role can do on a table.
- Policies (RLS): which rows the role can see in that table.

The full explanation is in [`docs/api-verification-evidence.md`](docs/api-verification-evidence.md).

## Postman

Files are in `postman/`:
- `CampusStore_Data_API.postman_collection.json` has six requests: all categories, all products, products by category id, products under Rs 100 sorted by price, a guest PATCH on a price (must be denied), and a GET to check the price did not change.
- `CampusStore_Env.postman_environment.json` has blank `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. I fill them in only on my machine and do not commit them.

Every request sends the publishable key in the `apikey` header with no other auth.

## Steps to repeat it

1. In the SQL Editor run `schema.sql`, `seed.sql`, then `permissions.sql`.
2. Run `verify_permissions.sql`. A clean run means every check passed.
3. Import the collection and environment into Postman and fill in the URL and key.
4. Send the six requests.

I did these steps on my own Supabase project, `campusstore`. All 7 checks in `verify_permissions.sql` passed. Then I sent the six requests with the publishable key. Requests 1 to 4 returned 200 with JSON. The guest PATCH in request 5 came back as HTTP 401 with code `42501` and the message "permission denied for table products". Request 6 showed the price of product 2 was still 65. The SQL outputs and the responses are saved in the evidence file.

## What the dashboard shows

In the Supabase dashboard both tables show "custom Data API permissions", and the Data API settings page says 0 of 2 tables are "exposed". This is because `anon` and `authenticated` have only SELECT, not full access. Reads through the API still work, as requests 1 to 4 show. It is the read-only behaviour I wanted.

## Run the app

```bash
npm install
npx tsc --noEmit
npx expo start
```

## Screenshots

| Tables with RLS on | Policies |
| --- | --- |
| ![Tables with RLS](screenshots/supabase-tables-rls.png) | ![RLS policies](screenshots/supabase-rls-policies.png) |

The first is the table list with RLS enabled. The second is the Policies page with my two SELECT policies for `anon` and `authenticated`.

## Demo

--video--
