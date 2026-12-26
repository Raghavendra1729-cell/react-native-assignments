# CampusStore, Assignment 15: complete shopping flow

This one is about testing the full cart flow and fixing what breaks: many products, fast taps, empty categories and no internet.

## What I built

- Fixed a double tap bug on View Cart (below).
- `src/utils/errors.ts` turns a raw network error into a readable message.
- Home, Explore and the category screen have Try Again when loading fails. They never fall back to made up products.
- Checked labels, list keys, bottom spacing and price format for categories with an odd number, an even number and no products.

## State and actions

```ts
cartItems: { product: Product; count: number }[]   // the only cart state

addToCart(product)       new row with count 1, or count + 1
decrementQuantity(id)    count - 1, the row goes at zero, unknown id does nothing
removeFromCart(id)       the row goes
clearCart()              empty array
getProductCount(id)      count or 0
totalItems, totalAmount  worked out from cartItems
```

One product id goes through all of it: `ProductCard` calls `addToCart`, the provider finds the row by id, `FloatingCartBar` shows the totals and `cart.tsx` uses the id as the list key.

`product.quantity` is the pack size from the database. `count` is what the shopper picked. The cart is only in memory, so a full restart empties it. Cart actions never write to the database.

## The bug I fixed

**What happened:** in Assignment 14, tapping View Cart twice quickly opened the cart screen two times. I had to press Back twice to get out.

**Why:** the bar used `router.push('/cart')`, and `push` always adds a new screen.

**Fix:** `router.navigate('/cart')`. It does not add the screen again if it is already on top. The same double tap now needs one Back.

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
| Three products from Stationery and Study Gear | Card, Home bar, category bar and cart all agree: 3 items, ₹1084.00 |
| Double tap on View Cart | One Back leaves the cart (two before the fix) |
| Clear, then add again | No bar when empty, then the bar is back with 1 item |
| Campus Merch (no products) | "No products in Campus Merch yet" |
| `/category/999` and `/category/abc` | "Category not found" |
| Category with the server blocked | "Could not load catalogue", and Try Again loads it when the connection is back |
| Home and Explore with the server blocked | Error message, and Try Again works |
| Reload the app | Cart is empty |
| Catalogue after cart actions | Same products and prices, the app sends only reads |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| Three products | Empty category | No connection |
| --- | --- | --- |
| ![Three products](screenshots/cart-three-products.png) | ![Empty category](screenshots/empty-category.png) | ![No connection](screenshots/offline-category.png) |

## Viva answers

1. Why must the provider wrap the Stack and not one screen? The Stack holds all the screens. A provider inside one screen is removed with that screen and its cart goes with it. The other screens could not read it either.
2. Why functional state updates? `setCartItems(prev => ...)` always gets the latest cart. With `setCartItems(addItem(cartItems, p))` two quick taps could both start from the same old cart and one would be lost.
3. How do find, map, filter and reduce help? `find` gets the count of one product. `map` makes a new array with one row changed. `filter` drops a row. `reduce` adds up the units and the money.
4. Why is the total derived? It can always be worked out from the rows. A stored total is a second copy that can go wrong.
5. Package quantity and cart count? Package quantity is text about the product, like "Set of 5", and comes from the database. Cart count is a number the shopper picks. Two packs of "Set of 5" is count 2.
6. Why does the cart reset after a cold restart? It is only in React state, which is in memory. Closing the app frees the memory.

## Demo

--video--
