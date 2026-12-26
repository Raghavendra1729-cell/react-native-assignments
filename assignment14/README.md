# CampusStore, Assignment 14: cart screen

The cart screen lists everything that was picked. Counts can be changed, a product can be removed and the whole cart can be cleared.

## What I built

- `src/app/cart.tsx`: a FlatList with the product id as key, and a footer with the item count and total.
- `src/components/CartRow.tsx`: image, name, pack size, unit price, selected count, line total and Remove. It gets a `CartItem` and callbacks.
- `removeFromCart(productId)` and `clearCart()` are in the provider.
- `src/utils/confirm.ts` asks before clearing. It uses `Alert` on a phone and `window.confirm` on web, because `Alert` does nothing on web.
- An empty cart shows a message and Start Shopping. The footer and Clear Cart are hidden then.

## Why the screens stay in sync

Home, category, bar and cart all read the same `cartItems` from the context. The cart screen has no copy of it. When I change a count in the cart and go Back, the product card already shows the new count.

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
| Rs 80 x 2 and Rs 25 x 3 | 5 units, 2 rows, 235 (`tests/cart.test.mjs`) |
| Notebook x 2 and Cup Noodles x 3 in the app | 5 items, 2 rows, ₹280.00 |
| Remove one product | Only that row goes, the total follows |
| Clear Cart, then Cancel | Nothing changes |
| Clear Cart, then confirm | Empty screen, no footer, no bar |
| Go back to the catalogue after clearing | Buttons say ADD again |
| Extra case: change a count in the cart, then Back | Card and bar show the new count |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| Cart | Empty cart |
| --- | --- |
| ![Cart](screenshots/cart-list.png) | ![Empty cart](screenshots/cart-empty.png) |

## Demo

--video--
