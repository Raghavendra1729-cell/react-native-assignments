# CampusStore, Assignment 11: shared cart

The ADD button now adds to a real cart. The cart belongs to the whole app, so it stays the same when I move between categories.

## What I built

- `src/types/cart.ts`: `CartItem` is `{ product: Product; count: number }`. `product.quantity` is the pack size, like "180 pages". `count` is how many the shopper picked. They are never mixed.
- `src/utils/cart.ts`: `addItem` and `countOf`. Plain functions that return a new array and never change the old one.
- `src/context/CartContext.tsx`: the typed context, `CartProvider` and `useCart`. `useCart` throws a clear error if it is used outside the provider.
- `src/app/_layout.tsx`: the provider wraps the root Stack once.
- `ProductCard` calls `addToCart` and shows `ADD (2)` when the product is in the cart.
- `CartCountNote` is a small temporary label with units and rows, only for testing.

## How adding works

```text
ADD on a ProductCard
  -> addToCart(product)
    -> setCartItems(prev => addItem(prev, product))
         id not in the cart: [...items, { product, count: 1 }]
         id in the cart:     map to a new array, that row gets count + 1
```

The product `id` decides if two products are the same, not the name. I use the function form of `setCartItems` so that two quick taps both count, because each one gets the latest state.

## Setup

You need Node.js 22.18 or newer, because the tests import `.ts` files directly.

1. Make a Supabase project. In its SQL Editor run `database/schema.sql`, `database/seed.sql` and `database/permissions.sql`, in this order.
2. Copy the env file and fill in your project URL and publishable key:
   ```bash
   cp .env.example .env
   ```
3. Install and start:
   ```bash
   npm install
   npm run typecheck
   npm test
   npx expo start -c
   ```

## Tests

I tested the web build of the app in a browser, against a local Supabase that I set up with the SQL files in `database/`.

| Test | What I saw |
| --- | --- |
| Add Spiral Ruled Notebook twice | One row with count 2, label says "2 units in 1 row" |
| Two products with the same name and different ids | Two separate rows (`tests/cart.test.mjs`) |
| Add in Stationery, go Back, add in Hostel Snacks, go Back | Home says "3 units in 2 rows", the notebook still says 2 |
| First start | No label and every button says ADD |
| Old array after an add | Unchanged (`tests/cart.test.mjs`) |
| Open every screen | No context error |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| Two units, one row | Same count on Home |
| --- | --- |
| ![Two units, one row](screenshots/category-two-units-one-row.png) | ![Same count on Home](screenshots/home-shared-count.png) |

## Demo

--video--
