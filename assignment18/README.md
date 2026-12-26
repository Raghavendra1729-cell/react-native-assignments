# CampusStore, Assignment 18: protected profile

The profile shows the student who is really signed in. The data comes from the server and not from the form.

## What I built

- `src/app/profile.tsx` checks the session first and shows a loading state while it does.
- No session: the screen is replaced with `/signup`.
- With a session it calls `getUser`, and shows name, email, initials and the date the account was made.
- `src/utils/profile.ts` handles a missing name or date.
- The Account button on Home now opens `/profile`.
- Effect cleanup ignores an answer that comes after the screen is closed.
- `src/utils/withTimeout.ts` stops waiting after 8 seconds. With an expired login and no internet, the Supabase client keeps trying for about 25 seconds.

## Screen states

| State | When | Button |
| --- | --- | --- |
| Checking | session is being read | none |
| Not configured | `.env` is missing | Back to Home |
| Expired | the server refused the session | Sign In |
| Error | no connection | Try Again |
| Ready | `getUser` worked | Continue Shopping |

The old profile is cleared before every check, so it cannot stay on the screen under an error.

`getSession` reads what is saved on the device. `getUser` asks the server. The name is in user metadata, which users can change themselves, so I only display it. It must not be used for permissions.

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
| Guest taps Account | Signup opens, no profile data is shown on the way |
| Sign in | Name and email of that account |
| Account with no name | "CampusStore student" and initials from the email |
| Changed the saved session by hand | Server refuses it: "Your session has ended", no profile data |
| Open the profile offline | "Could not load your profile", Try Again works when the connection is back |
| Continue Shopping | Home opens |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| Profile | Offline |
| --- | --- |
| ![Profile](screenshots/profile.png) | ![Offline](screenshots/profile-offline.png) |

## Demo

--video--
