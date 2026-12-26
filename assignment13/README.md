# CampusStore, Assignment 13: floating cart bar

A bar at the bottom shows how many items are in the cart and the total. It is on Home and on the category screens.

## What I built

- `sumItems` and `sumAmount` in `src/utils/cart.ts`, both with `reduce`. The amount is rounded to paise.
- `totalItems` and `totalAmount` in the context are worked out from `cartItems` on every render.
- `src/components/FloatingCartBar.tsx` shows the count, the amount with two decimals and View Cart. With an empty cart it renders nothing.
- Lists get extra bottom space when the bar is showing, so the last product can be scrolled above it.
- `/cart` is a simple page for now. The full cart screen is Assignment 14.
- The temporary count label from Assignment 11 is gone.

## Totals are not state

Two notebooks are two items but one row, so I add up the counts and not the rows. If the total was in its own `useState`, every add, minus and remove would have to update it too. Missing one would show a wrong price. With `reduce` there is nothing to forget.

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
| Rs 50 x 2 and Rs 30 x 1 | 3 items, 130 (`tests/cart.test.mjs`) |
| Notebook x 2 and Sticky Notes x 1 in the app | 3 items, ₹185.00 |
| Take one notebook away | 2 items, ₹120.00 |
| Take everything away | Bar disappears at once |
| View Cart, then Back | `/cart` opens, the cart is the same after Back |
| Scroll to the last product and the last category | Both end above the bar |
| Add from two screens | The bar on both screens shows the same numbers |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| Category | Home |
| --- | --- |
| ![Category](screenshots/cart-bar-category.png) | ![Home](screenshots/cart-bar-home.png) |

## Demo

--video--
