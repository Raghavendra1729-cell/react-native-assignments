# Assignment 8 - Data API security and test evidence

Every request here uses only the publishable key in the `apikey` header. I never use the database password or a secret / service_role key. The key is redacted below. The project is my own Supabase project `campusstore` (region ap-south-1). The requests are the ones in [`postman/CampusStore_Data_API.postman_collection.json`](../postman/CampusStore_Data_API.postman_collection.json).

## Where this evidence comes from

- I ran `database/schema.sql`, `database/seed.sql` and `database/permissions.sql` on my Supabase project, then `database/verify_permissions.sql`. The verify file switches to the `anon` role, which is the role the Data API uses for a request with the publishable key.
- I sent the six requests of the Postman collection to the live Data API of the same project with the publishable key. The responses below are what came back. In the output I trimmed the `select` list of requests 1 to 3 to keep it short, and request 2 has `limit=4`.
- A SQL Editor query runs as a powerful role and ignores these limits. So it cannot prove what the public API allows. Only a request with the guest key can.

## Exposure, privileges and RLS

These are three different layers.

| Layer | What it decides | My setting |
| --- | --- | --- |
| Table exposure | Which tables the Data API serves at `/rest/v1/...` | `public` schema exposed, `category` and `products` exposed from the dashboard, then limited to SELECT by `permissions.sql` |
| Privileges (`GRANT` / `REVOKE`) | Which operations a role may run on a table | `anon` and `authenticated` have SELECT only. No INSERT, UPDATE or DELETE |
| Row Level Security | Which rows the role can see inside the table | RLS on for both. `category`: all rows. `products`: only rows with `is_available = true`. No write policies |

A request must pass all three. For example the guest PATCH fails at the privilege layer first (`permission denied for table products`). If it had the privilege, RLS would still have no UPDATE policy to allow it.

In Integrations, Data API settings, the `public` schema is exposed. I used the dashboard's "Exposed tables" control to expose `category` and `products`. That grants `anon` and `authenticated` SELECT, INSERT, UPDATE and DELETE. Then I ran `permissions.sql` again. It revokes everything and grants only SELECT, because the brief wants a read-only catalogue. After that the dashboard no longer counts the tables as fully exposed. It labels them "API DISABLED" / "custom Data API permissions", even though GET requests with the publishable key still work. The 200 responses below are the proof.

## Why a publishable key is fine in the app and a secret key is not

- The publishable key only tells Supabase which project the request is for. A request with it runs as `anon`, so it can do only what the grants and policies allow.
- The database password and the secret / service_role key skip RLS and the role limits. If I put one in the app, anyone could pull it out of the bundle and change prices or delete products. So they stay out of the client, out of Postman exports and out of git.

## Privilege and policy check (`database/permissions.sql`)

This is the output of running the file on my project:

```text
REVOKE
GRANT
GRANT
ALTER TABLE
ALTER TABLE
psql:permissions.sql:16: NOTICE:  policy "Anyone can read categories" for relation "public.category" does not exist, skipping
DROP POLICY
psql:permissions.sql:17: NOTICE:  policy "Anyone can read available products" for relation "public.products" does not exist, skipping
DROP POLICY
CREATE POLICY
CREATE POLICY
```

The checks at the end of the file printed:

```text
 tablename | rowsecurity 
-----------+-------------
 category  | t
 products  | t
(2 rows)

 tablename |             policyname             |        roles         |  cmd   |         qual          
-----------+------------------------------------+----------------------+--------+-----------------------
 category  | Anyone can read categories         | {anon,authenticated} | SELECT | true
 products  | Anyone can read available products | {anon,authenticated} | SELECT | (is_available = true)
(2 rows)

   role_name   |   table_name    | can_read | can_insert | can_update | can_delete 
---------------+-----------------+----------+------------+------------+------------
 anon          | public.category | t        | f          | f          | f
 anon          | public.products | t        | f          | f          | f
 authenticated | public.category | t        | f          | f          | f
 authenticated | public.products | t        | f          | f          | f
(4 rows)
```

The policies use `DROP POLICY IF EXISTS` before `CREATE POLICY`, so running the file again does not leave two copies of the same policy. The two "does not exist, skipping" notices above are from the first run, when there was nothing to drop yet.

## Role test (`database/verify_permissions.sql`)

```text
psql:verify_permissions.sql:72: NOTICE:  PASS [anon SELECT]: categories = 6, visible products = 18
psql:verify_permissions.sql:72: NOTICE:  PASS [anon UPDATE denied]: insufficient_privilege on public.products
psql:verify_permissions.sql:72: NOTICE:  PASS [anon INSERT denied]: insufficient_privilege on public.category
psql:verify_permissions.sql:72: NOTICE:  PASS [anon DELETE denied]: insufficient_privilege on public.products
psql:verify_permissions.sql:72: NOTICE:  PASS [integrity]: product id=2 price remains 65.00
psql:verify_permissions.sql:72: NOTICE:  PASS [RLS is_available=false]: anon visible products dropped from 18 to 17
psql:verify_permissions.sql:72: NOTICE:  PASS [restored]: product id=2 is_available set back to true
DO
```

All 7 checks passed. The anon role could read, but UPDATE, INSERT and DELETE were denied. The price stayed 65.00. Setting `is_available = false` on product 2 dropped the visible products from 18 to 17, and I set it back to true.

## Requests and responses (key redacted)

### 1. GET all categories
- Request: `GET {{SUPABASE_URL}}/rest/v1/category?select=id,name&order=id.asc`
- Header: `apikey: sb_publishable_********`
- Response: `200 OK`, 6 categories
```json
[
  {"id": 1, "name": "Stationery"},
  {"id": 3, "name": "Hostel Snacks"},
  {"id": 4, "name": "Study Gear"},
  {"id": 5, "name": "Bottles & Flasks"},
  {"id": 6, "name": "Room Essentials"},
  {"id": 7, "name": "Campus Merch"}
]
```

### 2. GET all products (first 4)
- Request: `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,price&order=id.asc&limit=4`
- Header: `apikey: sb_publishable_********`
- Response: `200 OK`, first 4 of the 18 products
```json
[
  {"id": 1, "name": "Masala Kettle Chips", "price": 35.0},
  {"id": 2, "name": "Spiral Ruled Notebook", "price": 65.0},
  {"id": 3, "name": "Graph Pad & Geometry Set", "price": 95.0},
  {"id": 4, "name": "Neon Highlighter Kit", "price": 110.0}
]
```

### 3. GET products of one category (Stationery)
- Request: `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,category_id,price&category_id=eq.1&order=id.asc`
- Header: `apikey: sb_publishable_********`
- Response: `200 OK`, 5 Stationery products and none from other categories
```json
[
  {"id": 2, "name": "Spiral Ruled Notebook", "category_id": 1, "price": 65.0},
  {"id": 3, "name": "Graph Pad & Geometry Set", "category_id": 1, "price": 95.0},
  {"id": 4, "name": "Neon Highlighter Kit", "category_id": 1, "price": 110.0},
  {"id": 8, "name": "Gel Pen Value Pack", "category_id": 1, "price": 120.0},
  {"id": 11, "name": "Pastel Sticky Notes Set", "category_id": 1, "price": 55.0}
]
```

### 4. GET products under Rs 100, sorted by price
- Request: `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc`
- Header: `apikey: sb_publishable_********`
- Response: `200 OK`, 7 products from Rs 35 to Rs 95, cheapest first
```json
[
  {"id": 1, "name": "Masala Kettle Chips", "price": 35.0},
  {"id": 6, "name": "Dark Chocolate Oat Bar", "price": 40.0},
  {"id": 9, "name": "Instant Cup Noodles", "price": 50.0},
  {"id": 11, "name": "Pastel Sticky Notes Set", "price": 55.0},
  {"id": 2, "name": "Spiral Ruled Notebook", "price": 65.0},
  {"id": 16, "name": "Cold Brew Coffee Can", "price": 85.0},
  {"id": 3, "name": "Graph Pad & Geometry Set", "price": 95.0}
]
```

### 5. Guest PATCH on a price (must be denied)
- Request: `PATCH {{SUPABASE_URL}}/rest/v1/products?id=eq.2`
- Header: `apikey: sb_publishable_********`, `Content-Type: application/json`
- Body: `{"price": 65}`
- Response: `HTTP 401`, code `42501`. The request was denied and nothing was changed.
```json
{
  "code": "42501",
  "details": null,
  "hint": "Grant the required privileges to the current role with: GRANT UPDATE ON public.products TO anon;",
  "message": "permission denied for table products"
}
```

### 6. GET to check the price did not change
- Request: `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,price&id=eq.2`
- Header: `apikey: sb_publishable_********`
- Response: `200 OK`, the price is still 65
```json
[
  {"id": 2, "name": "Spiral Ruled Notebook", "price": 65.0}
]
```

## Hiding an unavailable product through the API

This checks the `is_available = true` policy on `products` with the publishable key. I counted the rows with `Prefer: count=exact`, then switched product 2 off and on as the database owner in psql.

```text
Step 1: GET /rest/v1/products?select=id with Prefer: count=exact (publishable key)
content-range: 0-0/18

Step 2 (as the database owner, psql): UPDATE public.products SET is_available = false WHERE id = 2;

Step 3: same GET again
content-range: 0-0/17
GET /rest/v1/products?select=id,name&id=eq.2
[]

Step 4 (as the database owner, psql): UPDATE public.products SET is_available = true WHERE id = 2;

Step 5: same GET again
content-range: 0-0/18
[{"id":2,"name":"Spiral Ruled Notebook"}]
```

The count went from 18 to 17 when `is_available` was false, and product 2 was missing from the result. When I set it back to true the count was 18 again and product 2 returned. So the policy hides the row from the public API.
