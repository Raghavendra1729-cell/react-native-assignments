# CampusStore

CampusStore is a campus essentials browsing app I am building with Expo and React Native. Students will be able to look through stationery, snacks, study gear, bottles and room essentials. It is only for browsing, there is no checkout.

## Assignment 1: Home screen

This first milestone is a static home screen.

What is on the screen:
- A header with the app name, the tagline "Ready for your next class" and the delivery location. The name and location sit in one row using `flexDirection: 'row'`.
- A search `TextInput` with a placeholder that tells you what to search for. It is uncontrolled for now.
- A `ScrollView` with the "Shop by Category" title and a short intro. The category cards come in the next assignment.

How it is built:
- `SafeAreaView` from `react-native-safe-area-context` so nothing goes under the notch.
- All text is inside `Text`, nothing is written directly inside a `View`.
- Styles are all in `StyleSheet.create` at the bottom of `src/app/index.tsx`.

## Assignment 2: Interactive Home + Data-Driven Categories

- Added controlled search bar state (`searchQuery` with `useState`), conditional `Clear` button, and `"Searching for: ..."` preview when trimmed input is nonempty (no filtering yet).
- Created `src/data/categories.ts` with `Category` type and 6 campus categories (`Stationery`, `Hostel Snacks`, `Study Gear`, `Bottles & Flasks`, `Room Essentials`, `Campus Merch`).
- Created reusable `src/components/CategoryCard.tsx` with accessible `Pressable`, remote `Image` with fallback state, and typed `onPress` callback.
- Rendered the responsive 2-column category grid using `categories.map` and `flexWrap: 'wrap'`, showing an `Alert` with the selected category name on tap.

## Assignment 3: Category Navigation

- Updated root `src/app/_layout.tsx` to use Expo Router `Stack` with `(tabs)` and dynamic `category/[id]` screens.
- Moved `index.tsx` and `explore.tsx` into `src/app/(tabs)/` with `src/app/(tabs)/_layout.tsx` preserving the native/web tab navigator.
- Replaced the category tap alert on Home with `useRouter().push({ pathname: '/category/[id]', params: { id: category.id } })`.
- Created `src/app/category/[id].tsx` reading `id` via typed `useLocalSearchParams`, looking up the category with `categories.find`, setting the Stack header title to `category?.name ?? 'Category'`, and rendering a `"Category not found"` view for unknown IDs like `/category/999`.

## Run it

```
npm install
npx expo start
```

Then open it in Expo Go on a phone or press `i` / `a` for a simulator.
