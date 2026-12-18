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

## What I tested

- Home and Explore tabs both open.
- Tapping a category card opens `/category/[id]` for that category.
- The header title is the category name.
- An unknown id like `/category/999` shows "Category not found".
- The Back to Home button and the back button both work.

## Run it

```
npm install
npx expo start
```

Then open it in Expo Go on a phone, or press `i` or `a` for a simulator, or `w` for web. `npx tsc --noEmit` passes with no errors.

## Screenshots

![Home](screenshots/home.png)
![Stationery category screen](screenshots/category-stationery.png)
![Category not found](screenshots/category-not-found.png)

## Demo

--video--
