# CampusStore, Assignment 19: session and logout

The student stays signed in after closing the app. Logging out clears the session, the profile and the cart.

## What I built

- `utils/supabase.ts` uses AsyncStorage on a phone and the browser's localStorage on web, with `persistSession` and `autoRefreshToken`.
- `src/components/SessionWatcher.tsx` is in the root layout. It starts token refresh when the app is open and stops it in the background, and removes its listener on cleanup.
- Logout uses `signOut({ scope: 'local' })`. The button is disabled while it runs, and then the screen is replaced with `/signup`.
- The profile checks the session every time it gets focus, so Back and deep links are checked too.
- If the session ends somewhere else, like in another browser tab, the open profile is hidden at once.
- The cart is cleared when the signed-in user leaves or changes. A guest who signs in keeps the cart.

## Session and cart are different

| | Session | Cart |
| --- | --- | --- |
| Where | AsyncStorage or localStorage | React state |
| After a restart | still there | empty |
| After logout | removed | cleared |
| Who manages it | Supabase client | `CartProvider` |

I do not save an `isLoggedIn` value. It could say true after the session is gone. The app always asks the Supabase client.

If logout runs with no internet, the SDK removes the session from the device and still returns an error. So after an error I check if a session is left. Only then the app says "You are still signed in".

AsyncStorage is not encrypted. It is fine for this class project. A real app should use the phone's secure storage and also have things like email confirmation and password reset.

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

In the Supabase dashboard, under Authentication > Sign In / Providers > Email, turn off "Confirm email" for a classroom project, so signup gives a session straight away. Do not do this on a real project. With it on, signup shows a "check your email" message and does not open the profile.

## Tests

I tested the web build of the app in a browser, against a local Supabase that I set up with the SQL files in `database/`.

| Test | What I saw |
| --- | --- |
| Sign in, reload the app, open the profile | Still signed in |
| Log out | Signup opens and the cart is empty |
| Back and `/profile` after logout | Signup, no old profile |
| Sign in with a second account | Only the second name and email |
| Guest cart, then sign in | Cart is kept |
| Sign in as another user without logging out first | Cart of the first user is cleared |
| Storage fails during logout | "You are still signed in", no false success |
| Log out offline | This device is signed out |
| Log out in another tab | The open profile changes to "Your session has ended" |
| Open the profile offline with an expired login | Error with Try Again after about 8 seconds, works again when the connection is back |
| Browse as a guest after logout | Catalogue works |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| First account | /profile after logout | Second account |
| --- | --- | --- |
| ![First account](screenshots/first-account.png) | ![/profile after logout](screenshots/profile-after-logout.png) | ![Second account](screenshots/second-account.png) |

## Demo

--video--
