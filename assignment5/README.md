# CampusStore

CampusStore is a React Native + Expo Router mobile app for browsing everyday campus essentials: stationery, hostel snacks, study gear, bottles & flasks, room essentials, and campus merch. Built strictly within the Class 1 and Class 2 syllabus (core RN primitives, `SafeAreaView`, `StyleSheet` & Flexbox, `useState`, typed data models, reusable components, Expo Router Stack + Tabs + dynamic `[id]` route, and two-column `FlatList`). It is a browsing interface only (no checkout or cart state; tapping **ADD** shows a product-specific placeholder alert).

## Milestone Progression & Git Tags

| Milestone | Tag | Summary |
| --- | --- | --- |
| **Assignment 1** | `assignment-1` | Static CampusStore Home shell with `SafeAreaView`, header row (`flexDirection: 'row'`), delivery location, uncontrolled search `TextInput`, `ScrollView` intro section, and `StyleSheet.create`. |
| **Assignment 2** | `assignment-2` | Controlled search (`useState`), conditional `Clear` button & `"Searching for: ..."` preview (no filtering), `src/data/categories.ts`, reusable `CategoryCard`, 2-column `flexWrap` grid, and category tap `Alert`. |
| **Assignment 3** | `assignment-3` | Root `Stack` (`src/app/_layout.tsx`), `(tabs)` layout preserving `Home` and `Explore`, dynamic `src/app/category/[id].tsx` with `useRouter().push`, `useLocalSearchParams`, `categories.find`, `Stack.Screen` title fallback, and `"Category not found"` view. |
| **Assignment 4** | `assignment-4` | Typed `src/data/products.ts` (14 campus items linked via `categoryId`), reusable `ProductCard` (2-line name, image fallback, pack quantity, `₹` price, `ADD` alert callback), and filtered `ScrollView` + `map` listing. |
| **Assignment 5** | `assignment-5` | Refactored category catalog to a two-column `FlatList` (`numColumns={2}`, `columnWrapperStyle`, `keyExtractor`, `ListHeaderComponent`, `ListEmptyComponent`), distinct valid-empty vs. invalid-category (`404`) views, SPA web fix (`web.output: "single"`), and full verification. |

## Navigation Flow

```text
Root Stack (src/app/_layout.tsx)
├── (tabs) (src/app/(tabs)/_layout.tsx)  [headerShown: false]
│   ├── Home (src/app/(tabs)/index.tsx)
│   │   └── Tap CategoryCard -> router.push({ pathname: '/category/[id]', params: { id } })
│   └── Explore (src/app/(tabs)/explore.tsx)
│       └── Quick-jump category chips -> /category/[id]
└── category/[id] (src/app/category/[id].tsx)  [headerTitle: category?.name ?? 'Category']
    ├── Valid category with products -> 2-column FlatList + ProductCard (ADD -> Alert)
    ├── Valid category with 0 products (e.g. /category/campus-merch) -> ListEmptyComponent
    └── Unknown category ID (e.g. /category/999) -> "Category not found" 404 screen + Back to Home
```

## Folder Structure

```text
campusstore-mobile/
├── app.json
├── package.json
├── tsconfig.json
├── screenshots/
│   ├── home.png
│   ├── home-search.png
│   ├── category-stationery.png
│   ├── category-empty.png
│   └── category-not-found.png
└── src/
    ├── app/
    │   ├── _layout.tsx
    │   ├── (tabs)/
    │   │   ├── _layout.tsx
    │   │   ├── index.tsx
    │   │   └── explore.tsx
    │   └── category/
    │       └── [id].tsx
    ├── components/
    │   ├── CategoryCard.tsx
    │   ├── ProductCard.tsx
    │   ├── app-tabs.tsx
    │   └── app-tabs.web.tsx
    └── data/
        ├── categories.ts
        └── products.ts
```

## TypeScript Models

```ts
// src/data/categories.ts
export type Category = {
  id: string;
  name: string;
  image: string;
};

// src/data/products.ts
export type Product = {
  id: string;
  categoryId: string; // references Category.id
  name: string;
  price: number;      // numeric in data; ₹ formatted in UI
  quantity: string;
  image: string;
};
```

- **6 Categories:** `stationery`, `snacks`, `study-gear`, `bottles`, `room-essentials`, and `campus-merch`.
- **14 Products:** 4 in Stationery, 4 in Hostel Snacks, 2 in Study Gear, 2 in Bottles & Flasks, 2 in Room Essentials, and 0 in Campus Merch (for directly demonstrating the valid empty-category `ListEmptyComponent` state).

## Verified Test Scenarios

1. **Home Screen & Safe Layout:** Header (`CampusStore`, `"Ready for your next class"`, `"Delivering to Hostel Block C"`), search input, intro copy, and 6-card 2-column category grid render cleanly on a mobile viewport (`390×844`) with all images loaded and fallback handling on image error.
2. **Controlled Search Preview:** Typing `"notebooks"` shows `"Searching for: notebooks"` and the `"Clear"` button while keeping all 6 categories visible (unfiltered). Tapping `"Clear"` resets the input and hides both.
3. **Dynamic Category Navigation & 2-Column FlatList:** Tapping `"Stationery"` opens `/category/stationery` with Stack header `"Stationery"`, `ListHeaderComponent` (`"4 items available"`), and 4 `ProductCard`s in a 2-column grid.
4. **Placeholder ADD Alert:** Tapping `ADD` on `"Spiral Ruled Notebook"` displays `"Cart Coming Soon - Spiral Ruled Notebook (₹65) - cart is coming soon!"` with no cart state or counter mutations.
5. **Valid Empty Category (`ListEmptyComponent`):** Tapping `"Campus Merch"` opens `/category/campus-merch` and renders `"RESTOCKING - No products in Campus Merch yet"` with a `"Browse Other Categories"` action.
6. **Invalid Category Route (`404`):** Opening `/category/999` renders the distinct `"Category not found"` view with `"Back to Home"` and zero crashes or console errors.
7. **Tabs & Back Navigation:** Switching between `Home` and `Explore` tabs and returning from category detail screens works smoothly.

## Screenshots

| Home | Search Preview | Category Catalog (2-Column FlatList) |
| --- | --- | --- |
| ![Home](screenshots/home.png) | ![Search Preview](screenshots/home-search.png) | ![Stationery Catalog](screenshots/category-stationery.png) |

| Valid Empty Category (`ListEmptyComponent`) | Invalid Route (`/category/999`) |
| --- | --- |
| ![Empty Category](screenshots/category-empty.png) | ![Category Not Found](screenshots/category-not-found.png) |

## Run Locally

```bash
npm install
npx tsc --noEmit
npx expo start
```

Open in Expo Go on a phone, or press `i` (iOS simulator), `a` (Android emulator), or `w` (web).
