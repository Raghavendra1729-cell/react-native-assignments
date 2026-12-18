# CampusStore

CampusStore is a small app for browsing campus essentials like stationery, snacks, study gear and bottles. I made it with Expo and React Native. It is only for browsing. There is no cart or checkout.

## Assignment 1: Home screen

This one is a static home screen.

- The header has the app name, the tagline "Ready for your next class" and the delivery location. The name and location are in one row with `flexDirection: 'row'`.
- There is a search `TextInput` with a placeholder. It is uncontrolled for now.
- Below the header is a `ScrollView` with the "Shop by Category" title and a short intro. The category cards come later.
- I used `SafeAreaView` so the content stays out of the notch area.
- All text is inside `Text`. Styles are in `StyleSheet.create` at the bottom of the file.

## What I tested

- The app opens on the Home screen without a crash.
- The header, the search box and the "Shop by Category" section are all visible.
- On a small phone size the text is still readable and the page scrolls because of the `ScrollView`.
- All the text is inside `Text`, so there are no warnings in the console.

## Run it

```
npm install
npx expo start
```

Then open it in Expo Go on a phone, or press `i` or `a` for a simulator, or `w` for web. `npx tsc --noEmit` passes with no errors.

## Screenshots

![Home](screenshots/home.png)
![Explore](screenshots/explore.png)

## Demo

--video--
