# CampusStore, Assignment 16: signup and sign-in form

One account screen with two modes. In this assignment it only checks the form and does not sign anyone in.

## What I built

- `src/app/signup.tsx`: signup has full name, email, password and confirm password. Sign-in has email and password. A link switches between them.
- `src/components/FormField.tsx`: label, controlled `TextInput` and error text.
- `src/utils/authForm.ts`: the validation as plain functions.
- Passwords use `secureTextEntry`. Email uses the email keyboard with no auto-capitals.
- The form is in a `ScrollView` inside a `KeyboardAvoidingView`, so the button can be reached with the keyboard open.
- The Account button on Home opens the form.

## Rules of the form

| Field | Signup | Sign-in |
| --- | --- | --- |
| Full name | needed, trimmed | not shown |
| Email | needed, looks like an email, trimmed | same |
| Password | at least 8 characters, never trimmed | needed |
| Confirm password | same as password | not shown |

A space can be a real part of a password, so I never change it. Sign-in does not check the length, because only the server knows if the password is right. Switching mode clears passwords and errors and keeps the email.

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

## Tests

I tested the web build of the app in a browser, against a local Supabase that I set up with the SQL files in `database/`.

| Test | What I saw |
| --- | --- |
| Submit an empty form | An error under each field |
| `asha@mail`, `student`, `a b@example.com` | Email error |
| 7 character password | "Use at least 8 characters." |
| Different confirm password | "The two passwords do not match.", and it goes away when one of them is changed |
| Sign-in mode | Two fields, no confirm password |
| Switch mode after errors | Passwords and errors are gone |
| Valid form | A message says the form is fine, nobody is signed in |
| Small screen | The form scrolls to the button |

`npm run typecheck` gives no errors and `npm test` passes.

## Screenshots

| Signup errors | Sign-in mode |
| --- | --- |
| ![Signup errors](screenshots/signup-errors.png) | ![Sign-in mode](screenshots/signin-mode.png) |

## Demo

--video--
