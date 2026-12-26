# CampusStore, Assignment 12: quantity selector

ADD turns into minus, count and plus once a product is in the cart. Going down to zero brings ADD back.

## What I built

- `decrementItem` in `src/utils/cart.ts` takes one away and filters the row out when it reaches zero. An unknown id returns the same array.
- `decrementQuantity(productId)` in the context.
- `src/components/QuantitySelector.tsx`: the minus / count / plus control. It gets the count and the callbacks as props.
- `ProductCard` shows ADD when the count is zero and `QuantitySelector` when it is not.
- It reads the count from the context. It has no count state of its own.
- Every button has an accessibility label with the product name, like "Add one more Spiral Ruled Notebook". On a narrow card the control wraps under the price.

## Why there is only one count

If the card kept its own count, it could be different from the cart after going to another screen. So the card only shows `getProductCount(id)` and the only place that changes it is the provider.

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
| ADD, plus, minus, minus | 1, 2, 1, then ADD again |
| ADD, then plus five times fast | Count is 6 |
| Decrease an unknown id | Other rows unchanged (`tests/cart.test.mjs`) |
| Leave the category and come back | Same counts on the controls |
| Press plus or minus | Only the count changes, no screen opens |
| Narrow screen | Control stays inside the card |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| Notebook 6, pens 1 |
| --- |
| ![Notebook 6, pens 1](screenshots/quantity-selector.png) |

## Demo

--video--
