# CampusStore

CampusStore is a small app for browsing campus essentials like stationery, snacks, study gear and bottles. I made it with Expo and React Native. It is only for browsing. There is no cart or checkout.

## Assignment 1: Home screen

This one is a static home screen.

- The header has the app name, the tagline "Ready for your next class" and the delivery location. The name and location are in one row with `flexDirection: 'row'`.
- There is a search `TextInput` with a placeholder. It is uncontrolled for now.
- Below the header is a `ScrollView` with the "Shop by Category" title and a short intro. The category cards come later.
- I used `SafeAreaView` so the content stays out of the notch area.
- All text is inside `Text`. Styles are in `StyleSheet.create` at the bottom of the file.

## Assignment 2: Search and categories

- The search box is now controlled. The text is kept in `searchQuery` with `useState`, and I use `value` and `onChangeText`.
- The Clear button only shows when the input is not empty.
- When the trimmed text is not empty, the screen shows "Searching for: ...". It does not filter anything yet.
- `src/data/categories.ts` has the `Category` type and 6 categories I made up for campus: Stationery, Hostel Snacks, Study Gear, Bottles & Flasks, Room Essentials and Campus Merch.
- `src/components/CategoryCard.tsx` takes a `category` and an `onPress` callback. It shows the image and the name inside a `Pressable`. If the image fails to load it shows the first two letters instead.
- Home uses `categories.map` with `key={category.id}` in a two column grid made with `flexWrap: 'wrap'`.
- Tapping a card shows an `Alert` with the category name.

## Assignment 3: Navigation

- The root `src/app/_layout.tsx` is now a `Stack`. The tabs live in `src/app/(tabs)/` with their own layout, so Home and Explore are still there.
- Tapping a category calls `router.push({ pathname: '/category/[id]', params: { id: category.id } })` instead of the alert.
- There is one screen for all categories: `src/app/category/[id].tsx`. It reads `id` with `useLocalSearchParams`, finds the category with `categories.find`, and sets the header title to `category?.name ?? 'Category'`.
- If the id is wrong, like `/category/999`, it shows "Category not found" and a Back to Home button.
- At this point the category screen only has a "Products coming next" box.

## Assignment 4: Products

- `src/data/products.ts` has the `Product` type and 14 products. Each one has a `categoryId` that matches a real category id. The price is a number, and the rupee sign is added in the UI.
- `src/components/ProductCard.tsx` takes `product` and `onAdd`. It shows the image, the name (2 lines at most), the pack size, the price and an ADD button.
- The category screen uses `products.filter(product => product.categoryId === id)` and renders a `ProductCard` for each one with `ScrollView` and `map`.
- ADD shows an alert with the product name saying the cart is coming soon. There is no cart state.
- The unknown category screen still works.

## Assignment 5: FlatList and final cleanup

- The product list on the category screen is now a `FlatList` with `data`, `renderItem`, `keyExtractor={item => item.id}` and `numColumns={2}`. `columnWrapperStyle` spaces the two columns.
- The category name and item count are in `ListHeaderComponent`.
- `ListEmptyComponent` shows a message when a real category has no products. Campus Merch has no products on purpose, so I can see this state.
- An unknown id like `/category/999` shows a different "Category not found" screen with a 404 badge.
- Home search, tabs, Explore and the back button all still work.
- In `app.json` I set `web.output` to `single` so a category link opens directly on web.

## How the screens connect

```
Root Stack (src/app/_layout.tsx)
  (tabs)   header hidden
    Home     tap a category card -> /category/[id]
    Explore  tap a category chip -> /category/[id]
  category/[id]
    category with products -> 2 column FlatList
    category with no products (campus-merch) -> empty message
    unknown id (/category/999) -> Category not found
```

## Folder tree

```
src/
  app/
    _layout.tsx
    (tabs)/
      _layout.tsx
      index.tsx
      explore.tsx
    category/
      [id].tsx
  components/
    CategoryCard.tsx
    ProductCard.tsx
  data/
    categories.ts
    products.ts
```

## TypeScript models

```ts
export type Category = {
  id: string;
  name: string;
  image: string;
};

export type Product = {
  id: string;
  categoryId: string; // matches Category.id
  name: string;
  price: number; // the rupee sign is added in the UI
  quantity: string;
  image: string;
};
```

There are 6 categories and 14 products: 4 in Stationery, 4 in Hostel Snacks, 2 each in Study Gear, Bottles & Flasks and Room Essentials, and none in Campus Merch.

## What I tested

1. Home shows the header, search box and the 6 category cards in two columns.
2. Typing "notebooks" shows "Searching for: notebooks" and the Clear button. All 6 categories stay on screen. Clear empties the box and hides both.
3. Tapping Stationery opens `/category/stationery` with the title "Stationery", "4 items available" and 4 cards in two columns.
4. Tapping ADD on Spiral Ruled Notebook shows an alert with the product name saying the cart is coming soon.
5. Tapping Campus Merch shows the empty message and a button to go back.
6. Opening `/category/999` shows "Category not found" and a Back to Home button.
7. Switching between Home and Explore and going back from a category works.

## Screenshots

Home, search, a category, the ADD alert, the empty category and the not found screen are in the `screenshots` folder.

![Home](screenshots/home.png)
![Search](screenshots/home-search.png)
![Stationery](screenshots/category-stationery.png)
![ADD alert](screenshots/add-alert.png)
![Empty category](screenshots/category-empty.png)
![Not found](screenshots/category-not-found.png)

## Run it

```
npm install
npx expo start
```

Then open it in Expo Go on a phone, or press `i` or `a` for a simulator, or `w` for web. `npx tsc --noEmit` passes with no errors.

## Demo

--video--
