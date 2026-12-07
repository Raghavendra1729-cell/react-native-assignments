# Assignment 8 - Data API Security & Verification Evidence

All requests below use the **publishable (guest) key** in the `apikey` header (`No Auth`) - never a database password or secret/service-role key. Project URLs and keys are redacted. Every URL and `select=` list matches [`postman/CampusStore_Data_API.postman_collection.json`](../postman/CampusStore_Data_API.postman_collection.json) directly.

## Security Model: Exposure vs. Grants vs. RLS

| Layer | What it controls | CampusStore configuration |
| --- | --- | --- |
| **1. Data API Table Exposure** | Which schemas and tables PostgREST serves over HTTPS (`/rest/v1/...`). | `public` schema exposed; only `category` and `products` exposed explicitly. |
| **2. Database Privileges (`GRANT` / `REVOKE`)** | Which SQL operations (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) a role (`anon`, `authenticated`) is allowed to execute on a table. | `REVOKE ALL` from `PUBLIC`, `anon`, `authenticated`; `GRANT USAGE` on `public` and `GRANT SELECT` only on `category` and `products`. Zero write privileges. |
| **3. Row-Level Security (`RLS`)** | Which individual rows inside an allowed table are visible or writable when a query runs. | Enabled on both tables (`rowsecurity = true`). `category` allows `SELECT` with `USING (true)`. `products` allows `SELECT` only when `USING (is_available = true)`. No `INSERT`/`UPDATE`/`DELETE` policies. |

### Why Publishable Keys Differ From Secret Keys
- The **publishable key (`sb_publishable_...`)** only identifies which Supabase project receives the API request. Unauthenticated mobile requests run as the PostgreSQL `anon` role and are strictly bounded by table grants and RLS policies.
- The **database password** and **secret / `service_role` key** bypass client role restrictions (and RLS). Putting either one into a mobile bundle or a guest Postman request would allow anyone to inspect the bundle and alter prices or delete catalogue records.

## Database Privilege & Policy Verification (`database/permissions.sql`)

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

## Redacted REST API Request / Response Evidence

### 1. `GET` All Categories
- **Request:** `GET {{SUPABASE_URL}}/rest/v1/category?select=id,name,image&order=id.asc`
- **Header:** `apikey: <REDACTED_PUBLISHABLE_KEY>`
- **Response:** `HTTP/1.1 200 OK` (6 categories returned)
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

### 2. `GET` All Available Products
- **Request:** `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,category_id,quantity,price,image&order=id.asc`
- **Header:** `apikey: <REDACTED_PUBLISHABLE_KEY>`
- **Response:** `HTTP/1.1 200 OK` (18 available products returned; first 3 shown)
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

### 3. `GET` Products Filtered by Category ID (`Stationery`)
- **Request:** `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,category_id,quantity,price,image&category_id=eq.1&order=id.asc`
- **Header:** `apikey: <REDACTED_PUBLISHABLE_KEY>`
- **Response:** `HTTP/1.1 200 OK` (5 Stationery items returned; zero items from other categories)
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

### 4. `GET` Products Below ₹100 Sorted Ascending
- **Request:** `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,quantity,price&price=lt.100&order=price.asc`
- **Header:** `apikey: <REDACTED_PUBLISHABLE_KEY>`
- **Response:** `HTTP/1.1 200 OK` (7 items returned in ascending price order from ₹35 to ₹95)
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

### 5. Denied Guest Write (`PATCH` No-Op Price Update)
- **Request:** `PATCH {{SUPABASE_URL}}/rest/v1/products?id=eq.2`
- **Headers:** `apikey: <REDACTED_PUBLISHABLE_KEY>`, `Content-Type: application/json`
- **Body:** `{"price": 65}`
- **Response:** `HTTP/1.1 403 Forbidden`
```json
{
  "code": "42501",
  "details": null,
  "hint": null,
  "message": "permission denied for table products"
}
```
- **Follow-up `GET` check:** `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name,price&id=eq.2` -> `[{"id": 2, "name": "Spiral Ruled Notebook", "price": 65}]` - row unchanged.

### 6. RLS `is_available` Visibility Check
- Temporarily set `is_available = false` on product `id = 2` (`Spiral Ruled Notebook`) in the database.
- `GET {{SUPABASE_URL}}/rest/v1/products?select=id,name&id=eq.2` returned `[]` (hidden from `anon`; total visible products dropped from 18 to 17).
- Restored `is_available = true`; `GET` returned `[{"id": 2, "name": "Spiral Ruled Notebook"}]` (total visible products back to 18).
