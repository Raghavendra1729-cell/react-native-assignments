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

## Run it

```
npm install
npx expo start
```

Then open it in Expo Go on a phone or press `i` / `a` for a simulator.
