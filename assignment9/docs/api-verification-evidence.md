# Assignment 8 - Data API security and test evidence

Every request here uses only the publishable key in the `apikey` header. I never use the database password or a secret / service_role key. Keys and project URL are redacted. The URLs match [`postman/CampusStore_Data_API.postman_collection.json`](../postman/CampusStore_Data_API.postman_collection.json).

## Where this evidence comes from

- The grants and policies (`database/permissions.sql`) and the role tests (`database/verify_permissions.sql`) were run on a local PostgreSQL copy of my schema and seed. The test switches to the `anon` role, which is the role the Data API uses for a request with the publishable key.
- The JSON below is what the Data API returns for each Postman request on this seed data. The denied PATCH is the 403 / `42501` error that Postgres gives to a role with no UPDATE privilege.
- To repeat it on my own Supabase project: run `schema.sql`, `seed.sql` and `permissions.sql` in the SQL Editor, fill in `postman/CampusStore_Env.postman_environment.json` locally (do not commit it), and send the six requests in the collection. The ids in the responses can differ if my category ids are different.
- A SQL Editor query runs as a powerful role and ignores these limits. So it cannot prove what the public API allows. Only a request with the guest key can.

## Exposure, privileges and RLS

These are three different layers.

| Layer | What it decides | My setting |
| --- | --- | --- |
| Table exposure | Which tables the Data API serves at `/rest/v1/...` | `public` schema, only `category` and `products` |
| Privileges (`GRANT` / `REVOKE`) | Which operations a role may run on a table | `anon` and `authenticated` have SELECT only. No INSERT, UPDATE or DELETE |
| Row Level Security | Which rows the role can see inside the table | RLS on for both. `category`: all rows. `products`: only rows with `is_available = true`. No write policies |

A request must pass all three. For example the guest PATCH fails at the privilege layer first (`permission denied for table products`). If it had the privilege, RLS would still have no UPDATE policy to allow it.

## Why a publishable key is fine in the app and a secret key is not

- The publishable key only tells Supabase which project the request is for. A request with it runs as `anon`, so it can do only what the grants and policies allow.
- The database password and the secret / service_role key skip RLS and the role limits. If I put one in the app, anyone could pull it out of the bundle and change prices or delete products. So they stay out of the client, out of Postman exports and out of git.

## Privilege and policy check (`database/permissions.sql`)

```text
 tablename | rowsecurity 
-----------+-------------
 category  | t
 products  | t

 tablename |             policyname             |        roles         |  cmd   |         qual          
-----------+------------------------------------+----------------------+--------+-----------------------
 category  | Anyone can read categories         | {anon,authenticated} | SELECT | true
 products  | Anyone can read available products | {anon,authenticated} | SELECT | (is_available = true)

   role_name   |   table_name    | can_read | can_insert | can_update | can_delete 
---------------+-----------------+----------+------------+------------+------------
 anon          | public.category | t        | f          | f          | f
 anon          | public.products | t        | f          | f          | f
 authenticated | public.category | t        | f          | f          | f
 authenticated | public.products | t        | f          | f          | f
```

The policies use `DROP POLICY IF EXISTS` before `CREATE POLICY`, so running the file again does not leave two copies of the same policy.

## Requests and responses (keys redacted)

### 1. GET all categories
- **Request:** `GET {{SUPABASE_URL}}/rest/v1/category?select=id,name,image&order=id.asc`
- **Header:** `apikey: <REDACTED_PUBLISHABLE_KEY>`
- **Response:** `200 OK`, 6 categories
```json
[
  { "id": 1, "name": "Stationery", "image": "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=400&q=80" },
  { "id": 3, "name": "Hostel Snacks", "image": "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80" },
  { "id": 4, "name": "Study Gear", "image": "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=400&q=80" },
  { "id": 5, "name": "Bottles & Flasks", "image": "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80" },
  { "id": 6, "name": "Room Essentials", "image": "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80" },
  { "id": 7, "name": "Campus Merch", "image": "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80" }
]
```

### 2. GET all products
- **Request:** `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,category_id,quantity,price,image&order=id.asc`
- **Header:** `apikey: <REDACTED_PUBLISHABLE_KEY>`
- **Response:** `200 OK`, 18 products (first 3 shown)
```json
[
  {
    "id": 1,
    "name": "Masala Kettle Chips",
    "category_id": 3,
    "quantity": "75 g pack",
    "price": 35,
    "image": "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=400&q=80"
  },
  {
    "id": 2,
    "name": "Spiral Ruled Notebook",
    "category_id": 1,
    "quantity": "180 pages",
    "price": 65,
    "image": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80"
  },
  {
    "id": 3,
    "name": "Graph Pad & Geometry Set",
    "category_id": 1,
    "quantity": "100 sheets + kit",
    "price": 95,
    "image": "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=400&q=80"
  }
]
```

### 3. GET products of one category (Stationery)
- **Request:** `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,category_id,quantity,price,image&category_id=eq.1&order=id.asc`
- **Header:** `apikey: <REDACTED_PUBLISHABLE_KEY>`
- **Response:** `200 OK`, 5 Stationery products and none from other categories
```json
[
  {
    "id": 2,
    "name": "Spiral Ruled Notebook",
    "category_id": 1,
    "quantity": "180 pages",
    "price": 65,
    "image": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80"
  },
  {
    "id": 3,
    "name": "Graph Pad & Geometry Set",
    "category_id": 1,
    "quantity": "100 sheets + kit",
    "price": 95,
    "image": "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=400&q=80"
  },
  {
    "id": 4,
    "name": "Neon Highlighter Kit",
    "category_id": 1,
    "quantity": "Set of 5",
    "price": 110,
    "image": "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=400&q=80"
  },
  {
    "id": 8,
    "name": "Gel Pen Value Pack",
    "category_id": 1,
    "quantity": "Pack of 10",
    "price": 120,
    "image": "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=400&q=80"
  },
  {
    "id": 11,
    "name": "Pastel Sticky Notes Set",
    "category_id": 1,
    "quantity": "400 sheets",
    "price": 55,
    "image": "https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=400&q=80"
  }
]
```

### 4. GET products under Rs 100, sorted by price
- **Request:** `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,quantity,price&price=lt.100&order=price.asc`
- **Header:** `apikey: <REDACTED_PUBLISHABLE_KEY>`
- **Response:** `200 OK`, 7 products from Rs 35 to Rs 95, cheapest first
```json
[
  { "id": 1, "name": "Masala Kettle Chips", "quantity": "75 g pack", "price": 35 },
  { "id": 6, "name": "Dark Chocolate Oat Bar", "quantity": "45 g bar", "price": 40 },
  { "id": 9, "name": "Instant Cup Noodles", "quantity": "70 g cup", "price": 50 },
  { "id": 11, "name": "Pastel Sticky Notes Set", "quantity": "400 sheets", "price": 55 },
  { "id": 2, "name": "Spiral Ruled Notebook", "quantity": "180 pages", "price": 65 },
  { "id": 16, "name": "Cold Brew Coffee Can", "quantity": "250 ml", "price": 85 },
  { "id": 3, "name": "Graph Pad & Geometry Set", "quantity": "100 sheets + kit", "price": 95 }
]
```

### 5. Guest PATCH on a price (must be denied)
- **Request:** `PATCH {{SUPABASE_URL}}/rest/v1/products?id=eq.2`
- **Headers:** `apikey: <REDACTED_PUBLISHABLE_KEY>`, `Content-Type: application/json`
- **Body:** `{"price": 65}`
- **Response:** `403 Forbidden`
```json
{
  "code": "42501",
  "details": null,
  "hint": null,
  "message": "permission denied for table products"
}
```
- **Follow-up GET:** `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,price&id=eq.2` gives `[{"id": 2, "name": "Spiral Ruled Notebook", "price": 65}]`. The price did not change.

### 6. RLS hides an unavailable product
- I set `is_available = false` on product 2 (Spiral Ruled Notebook) from the SQL side.
- `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name&id=eq.2` returned `[]`. The guest could no longer see it, and the visible total went from 18 to 17.
- I set `is_available = true` again. The same GET returned the product and the total was 18.
