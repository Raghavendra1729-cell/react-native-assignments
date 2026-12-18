# Assignment 7 - Seed and query results

I ran these on my own Supabase project (`campusstore`) after `database/schema.sql`. The output below is what I got.

## 1. One manual insert, then the batch seed

First I added `Stationery` by hand with the Insert row form in the Table Editor. It got `id = 1`. Then I ran `database/seed.sql` and this is its output:

```text
INSERT 0 5
INSERT 0 18
 total_categories 
------------------
                6
(1 row)

 total_products 
----------------
             18
(1 row)
```

The seed added the other 5 categories (`Stationery` was skipped by `ON CONFLICT (name) DO NOTHING`) and all 18 products. The category ids come from a `JOIN` on the name.

`Hostel Snacks` got `id = 3`, not 2. Postgres uses up an identity number even when the insert is skipped by a conflict. That is why the seed finds `category_id` by name and does not assume 1, 2, 3. The category ids in my project are 1, 3, 4, 5, 6 and 7.

I ran the seed a second time to check for duplicates:

```text
INSERT 0 0
INSERT 0 0
 total_categories 
------------------
                6
(1 row)

 total_products 
----------------
             18
(1 row)
```

Both inserts printed `INSERT 0 0` and the totals stayed at 6 and 18, so there were no duplicates.

## 2. Query results (`database/queries.sql`)

### 2.1a List all categories
```text
 id |       name       |                                            image                                             
----+------------------+----------------------------------------------------------------------------------------------
  1 | Stationery       | https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=400&q=80
  3 | Hostel Snacks    | https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=400&q=80
  4 | Study Gear       | https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=400&q=80
  5 | Bottles & Flasks | https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80
  6 | Room Essentials  | https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=400&q=80
  7 | Campus Merch     | https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80
(6 rows)
```

### 2.1b List all products
```text
 id |           name           | category_id |     quantity     | price  | stock | is_available 
----+--------------------------+-------------+------------------+--------+-------+--------------
  1 | Masala Kettle Chips      |           3 | 75 g pack        |  35.00 |    60 | t
  2 | Spiral Ruled Notebook    |           1 | 180 pages        |  65.00 |    42 | t
  3 | Graph Pad & Geometry Set |           1 | 100 sheets + kit |  95.00 |    18 | t
  4 | Neon Highlighter Kit     |           1 | Set of 5         | 110.00 |    25 | t
  5 | 4-Socket Extension Board |           6 | 2 m cord         | 449.00 |    14 | t
  6 | Dark Chocolate Oat Bar   |           3 | 45 g bar         |  40.00 |    55 | t
  7 | Leakproof Travel Mug     |           5 | 400 ml           | 349.00 |    16 | t
  8 | Gel Pen Value Pack       |           1 | Pack of 10       | 120.00 |    30 | t
  9 | Instant Cup Noodles      |           3 | 70 g cup         |  50.00 |    45 | t
 10 | Scientific Calculator    |           4 | 240 functions    | 899.00 |    15 | t
 11 | Pastel Sticky Notes Set  |           1 | 400 sheets       |  55.00 |    50 | t
 12 | Foldable Laptop Stand    |           4 | Aluminum alloy   | 699.00 |    10 | t
 13 | Roasted Trail Mix        |           3 | 150 g pouch      | 140.00 |    22 | t
 14 | Insulated Steel Bottle   |           5 | 750 ml           | 499.00 |    20 | t
 15 | Sipper Sports Bottle     |           5 | 1 L BPA-free     | 249.00 |    24 | t
 16 | Cold Brew Coffee Can     |           3 | 250 ml           |  85.00 |    28 | t
 17 | Mesh Desk Organizer      |           6 | 6 compartments   | 299.00 |    19 | t
 18 | Rechargeable Desk Lamp   |           4 | 1 unit (USB-C)   | 549.00 |    12 | t
(18 rows)
```

### 2.2 Products in Stationery (5 items)
```text
 id |           name           |     quantity     | price  
----+--------------------------+------------------+--------
  2 | Spiral Ruled Notebook    | 180 pages        |  65.00
  3 | Graph Pad & Geometry Set | 100 sheets + kit |  95.00
  4 | Neon Highlighter Kit     | Set of 5         | 110.00
  8 | Gel Pen Value Pack       | Pack of 10       | 120.00
 11 | Pastel Sticky Notes Set  | 400 sheets       |  55.00
(5 rows)
```

### 2.3 Search with `ILIKE '%bottle%'`
```text
 id |          name          |   quantity   | price  
----+------------------------+--------------+--------
 15 | Sipper Sports Bottle   | 1 L BPA-free | 249.00
 14 | Insulated Steel Bottle | 750 ml       | 499.00
(2 rows)
```

### 2.4a Products below Rs 100
```text
 id |           name           |     quantity     | price 
----+--------------------------+------------------+-------
  1 | Masala Kettle Chips      | 75 g pack        | 35.00
  6 | Dark Chocolate Oat Bar   | 45 g bar         | 40.00
  9 | Instant Cup Noodles      | 70 g cup         | 50.00
 11 | Pastel Sticky Notes Set  | 400 sheets       | 55.00
  2 | Spiral Ruled Notebook    | 180 pages        | 65.00
 16 | Cold Brew Coffee Can     | 250 ml           | 85.00
  3 | Graph Pad & Geometry Set | 100 sheets + kit | 95.00
(7 rows)
```

### 2.4b All products by price
```text
 id |           name           |     quantity     | price  
----+--------------------------+------------------+--------
  1 | Masala Kettle Chips      | 75 g pack        |  35.00
  6 | Dark Chocolate Oat Bar   | 45 g bar         |  40.00
  9 | Instant Cup Noodles      | 70 g cup         |  50.00
 11 | Pastel Sticky Notes Set  | 400 sheets       |  55.00
  2 | Spiral Ruled Notebook    | 180 pages        |  65.00
 16 | Cold Brew Coffee Can     | 250 ml           |  85.00
  3 | Graph Pad & Geometry Set | 100 sheets + kit |  95.00
  4 | Neon Highlighter Kit     | Set of 5         | 110.00
  8 | Gel Pen Value Pack       | Pack of 10       | 120.00
 13 | Roasted Trail Mix        | 150 g pouch      | 140.00
 15 | Sipper Sports Bottle     | 1 L BPA-free     | 249.00
 17 | Mesh Desk Organizer      | 6 compartments   | 299.00
  7 | Leakproof Travel Mug     | 400 ml           | 349.00
  5 | 4-Socket Extension Board | 2 m cord         | 449.00
 14 | Insulated Steel Bottle   | 750 ml           | 499.00
 18 | Rechargeable Desk Lamp   | 1 unit (USB-C)   | 549.00
 12 | Foldable Laptop Stand    | Aluminum alloy   | 699.00
 10 | Scientific Calculator    | 240 functions    | 899.00
(18 rows)
```

### 2.5 Products with category names (`JOIN`)
```text
 id |       product_name       |     quantity     | price  |  category_name   
----+--------------------------+------------------+--------+------------------
  2 | Spiral Ruled Notebook    | 180 pages        |  65.00 | Stationery
  3 | Graph Pad & Geometry Set | 100 sheets + kit |  95.00 | Stationery
  4 | Neon Highlighter Kit     | Set of 5         | 110.00 | Stationery
  8 | Gel Pen Value Pack       | Pack of 10       | 120.00 | Stationery
 11 | Pastel Sticky Notes Set  | 400 sheets       |  55.00 | Stationery
  1 | Masala Kettle Chips      | 75 g pack        |  35.00 | Hostel Snacks
  6 | Dark Chocolate Oat Bar   | 45 g bar         |  40.00 | Hostel Snacks
  9 | Instant Cup Noodles      | 70 g cup         |  50.00 | Hostel Snacks
 13 | Roasted Trail Mix        | 150 g pouch      | 140.00 | Hostel Snacks
 16 | Cold Brew Coffee Can     | 250 ml           |  85.00 | Hostel Snacks
 10 | Scientific Calculator    | 240 functions    | 899.00 | Study Gear
 12 | Foldable Laptop Stand    | Aluminum alloy   | 699.00 | Study Gear
 18 | Rechargeable Desk Lamp   | 1 unit (USB-C)   | 549.00 | Study Gear
  7 | Leakproof Travel Mug     | 400 ml           | 349.00 | Bottles & Flasks
 14 | Insulated Steel Bottle   | 750 ml           | 499.00 | Bottles & Flasks
 15 | Sipper Sports Bottle     | 1 L BPA-free     | 249.00 | Bottles & Flasks
  5 | 4-Socket Extension Board | 2 m cord         | 449.00 | Room Essentials
 17 | Mesh Desk Organizer      | 6 compartments   | 299.00 | Room Essentials
(18 rows)
```

### 2.6 Count per category (`LEFT JOIN` and `GROUP BY`)
```text
 id |  category_name   | product_count 
----+------------------+---------------
  1 | Stationery       |             5
  3 | Hostel Snacks    |             5
  4 | Study Gear       |             3
  5 | Bottles & Flasks |             3
  6 | Room Essentials  |             2
  7 | Campus Merch     |             0
(6 rows)
```

`Campus Merch` shows 0 because `LEFT JOIN` keeps categories that have no products. An inner join would have dropped it.

### 2.7 Update one image URL
```text
-- UPDATE ... RETURNING
 id |         name          |                                           image                                           
----+-----------------------+-------------------------------------------------------------------------------------------
  2 | Spiral Ruled Notebook | https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80
(1 row)

UPDATE 1

-- Follow-up verification SELECT
 id |         name          |                                           image                                           
----+-----------------------+-------------------------------------------------------------------------------------------
  2 | Spiral Ruled Notebook | https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80
(1 row)
```

`UPDATE 1` means only one row changed, and the `SELECT` after it shows that row.
