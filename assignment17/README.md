# CampusStore, Assignment 17: Supabase Auth

The form now creates real accounts and signs in with Supabase Auth.

## What I built

- `signUp` sends email, password and `options.data.full_name`. `signInWithPassword` is for people who have an account.
- Only a response with a `session` opens the profile, with `router.replace('/profile')`.
- `src/utils/authErrors.ts` has short messages for the common error codes.
- While a request is running the button is disabled and shows a spinner. A ref blocks a second tap that comes before React has redrawn the button.
- If the shopper goes Back while the request is running, the answer does not pull them to the profile.
- Passwords are cleared after a good response. I do not store or log them.
- The profile is a placeholder until Assignment 18.

## Submit steps

```text
submit
  request already running?   stop
  form not valid?            show field errors, no request
  no .env?                   show the setup message
  signUp / signInWithPassword
    error                    show a short message, stay here
    user but no session      "Check your email", stay here
    session                  clear passwords, replace with /profile
```

A user object only says that an account exists. A session says that this person is signed in now. That is why I check `data.session` and not `data.user`.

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
| Create an account | Shows up in the Auth users list, and the profile opens |
| Wrong password | "Wrong email or password.", stays on the form |
| No connection | "Could not reach the account server...", stays on the form |
| Press Create Account five times fast | One request is sent |
| Create an account on a slow network and press Back to shopping | Stays on Home |
| Email that already has an account | Message to sign in instead |
| Signup with email confirmation on | "Check your email to confirm this account", profile stays closed |
| Browser console | No password or token in it |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| Signed in | Wrong password | Test users in the local Supabase |
| --- | --- | --- |
| ![Signed in](screenshots/signed-in-placeholder.png) | ![Wrong password](screenshots/wrong-password.png) | ![Test users in the local Supabase](screenshots/auth-users.png) |

## Demo

--video--
