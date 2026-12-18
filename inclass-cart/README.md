# CampusStore - In-class cart feature (Class 5)

This is my Class 5 in-class feature. I started from my assignment 10 app (live Supabase catalogue) and added a working cart: a floating cart bar on the category screen and a separate cart screen. The assignment folders are untouched; everything for this feature is in `inclass-cart/`.

## What I built

assignment10 did not have a cart yet, so I first made the baseline the brief talks about, then added the new features.

- `src/types/cart.ts` - `CartItem` is a product plus a count.
- `src/context/CartContext.tsx` - `addToCart`, `decrementQuantity`, `getProductCount`, plus the new `totalItems`, `totalAmount`, `removeFromCart` and `clearCart`.
- `src/components/ProductCard.tsx` - shows ADD, or `-` / count / `+` once the product is in the cart. It reads the cart with `useCart`, so there is no `onAdd` prop any more.
- `src/app/_layout.tsx` - the root `Stack` is wrapped in `CartProvider`, and the `cart` screen has the title "My Cart".
- `src/components/FloatingCartBar.tsx` - green bar at the bottom of the category screen with the item count and amount.
- `src/app/cart.tsx` - the cart screen.
- Stretch tasks: `CartItemCard` (image, name, pack size, unit price x count, line subtotal, `-`/`+` and Remove), a Clear Cart button with a confirm dialog, and `BillSummary` (item subtotal, then delivery and handling charges marked as illustrative, then an estimated total).

## Derived state

The only cart state is the `cartItems` array. `totalItems` and `totalAmount` are not stored in `useState`. They are calculated with `reduce` on every render, so they can never go out of sync with the items. Counts are changed with functional updates (`setCartItems(prev => ...)`) and without mutating anything. `decrementQuantity` filters out any item that reaches 0, so zero or negative counts are never kept.

## How both screens share the cart

`CartProvider` sits in the root layout, above the whole `Stack`. The category screen, the product cards, the floating bar and the cart screen all call `useCart()` and read the same provider, so they always show the same data. The cart is not passed through route params and not fetched from Supabase. Going back from the cart does not reset anything because the provider is never unmounted. The cart is in memory only, so a reload clears it (persistence is out of scope).

The bar is placed as a sibling of the `FlatList` with `position: 'absolute'`, and its bottom offset includes the safe-area inset. While it is visible the list gets extra bottom padding so the last product is not covered.

## Setup

```bash
cd inclass-cart
cp .env.example .env   # add your own Supabase URL and publishable key
npm install
npx tsc --noEmit
npx expo start -c
```

No `.env` is committed.

## Test table

These are the tests I ran on the app against my Supabase catalogue. `npx tsc --noEmit` also passes.

| Test | What I saw |
| --- | --- |
| Open category with no items | Floating bar hidden (it returns null when `totalItems` is 0) |
| Add one product | ADD becomes quantity 1, bar shows 1 item and its price with 2 decimals |
| Increment the product | Quantity 2, bar amount doubles |
| Add a product from another category | Bar shows combined items and total |
| Open View Cart | Both products listed with correct line totals |
| Navigate back | Quantities and totals unchanged (single root provider) |
| Remove last unit of a product | Product leaves the cart data (`decrementQuantity` filters it out) |
| Remove final unit | Bar disappears |
| Open cart with an empty cart | Empty message, Start Shopping goes to Home |
| Scroll a long category | Last product not blocked by the bar (conditional bottom padding) |
| `removeFromCart` and `clearCart` | Whole product / whole cart removed (Remove and Clear Cart buttons on the cart screen) |
| Reload the app | Cart resets, because it is in memory only |

TypeScript: `npx tsc --noEmit` passes with no errors.

In one run I added 2x Spiral Ruled Notebook and 1x Graph Pad. The bar showed 3 items and Rs 225.00, and the cart screen showed the line totals and the bill summary. After a reload the cart was empty.

## Screenshots

| Floating cart bar | Cart screen | Empty cart |
| --- | --- | --- |
| ![Floating cart bar](screenshots/floating-cart-bar.png) | ![Cart screen](screenshots/cart-screen.png) | ![Empty cart](screenshots/cart-empty.png) |

The cart is in memory, so I opened the empty cart by typing `/cart` in the browser after a reload.

## Demo

--video--
