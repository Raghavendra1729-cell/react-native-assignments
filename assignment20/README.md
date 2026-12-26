# CampusStore, Assignment 20: integrated app

CampusStore is a campus shop app made with Expo Router and Supabase. A guest can browse the live catalogue and fill a cart, then make an account, see a profile, go back to shopping and log out. There is no checkout, order or payment.

## What I built

- Everything from Assignments 1 to 19 in one app.
- `npm run check:access` checks what guests and signed-in users can do with the catalogue. Every write must be refused.
- The account form sends a signed-in user to the profile.
- An offline catalogue now shows its error in under a second instead of more than 7. If the saved login has also expired, it takes about 8 seconds.
- CampusStore icon and splash image instead of the Expo ones.

## Screens

```mermaid
flowchart TD
    Home["Home (tabs)"] --> Category["/category/[id]"]
    Home -->|cart bar| Cart["/cart"]
    Category -->|cart bar| Cart
    Cart -->|Start Shopping| Home
    Home -->|Account| Profile{"/profile: session?"}
    Profile -->|no| Signup["/signup"]
    Profile -->|yes| Details["Name, email, member since"]
    Signup -->|session| Details
    Details -->|Continue Shopping| Home
    Details -->|Log Out| Signup
```

## State

```text
RootLayout
  CartProvider        cartItems, in memory only
    SessionWatcher    token refresh, clears the cart when the user leaves
    Stack             tabs, category/[id], cart, signup, profile

Supabase client       session, saved on the device
PostgreSQL            category and products, read only for the app
```

## Schema

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCTS : contains
    CATEGORY {
        bigint id PK
        text name UK
        text image
        timestamptz created_at
    }
    PRODUCTS {
        bigint id PK
        bigint category_id FK
        text name
        text quantity
        numeric price
        text image
        integer stock
        boolean is_available
        timestamptz created_at
    }
```

Accounts are in Supabase's own `auth.users` table. The app has no password column anywhere.

## Auth flow

1. The form checks the fields and sends `signUp` or `signInWithPassword`.
2. No session in the answer means not signed in. The profile stays closed.
3. With a session, `/profile` reads it with `getSession` and asks the server with `getUser`.
4. The client saves the session and refreshes the token while the app is open.
5. Logout removes the session from this device, clears the cart and opens `/signup`.

## Permissions

| Role | SELECT | INSERT | UPDATE | DELETE |
| --- | --- | --- | --- | --- |
| `anon` (guest) | yes | no | no | no |
| `authenticated` | yes | no | no | no |

This is set in `database/permissions.sql` with grants, and RLS policies on both tables. The output of `npm run check:access` is in [docs/access-check.md](docs/access-check.md). The script makes one throwaway account, so run it only on a development project.

The app only has the project URL and the publishable key. `.env` is in `.gitignore`.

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

I tested the web build of the app in a browser, against a local Supabase that I set up with the SQL files in `database/`. I also checked the catalogue, the cart and the guest redirect against my hosted Supabase project.

| Test | What I saw |
| --- | --- |
| Guest cart: Notebook x 2, Cup Noodles x 1 | 3 items, ₹180.00 |
| Sign up with this cart | Profile opens, cart still has 3 items, ₹180.00 |
| Take one notebook away, then sign up | Cart still has 2 items, ₹115.00 |
| Read the catalogue while signed in | Works |
| Guest and signed-in writes | All refused with `42501` |
| Open `/signup` while signed in | Goes to `/profile` |
| Log out, then open `/profile` | Signup, cart is empty |
| Wrong password, then the right one | Error first, then the profile |
| Signup with email confirmation on | "Check your email", profile stays closed |
| Reload while signed in | Still signed in |
| Two accounts one after the other | Each one sees only its own profile |
| No `.env` | Setup message on Home, profile and form, no crash |
| Catalogue offline | Error in under a second, Try Again works |
| Catalogue and profile offline with an expired login | Error after about 8 seconds, Try Again works |
| Account server offline | Error with Try Again on the profile, message on the form |
| `/category/999` and `/category/abc` | "Category not found" |
| Android and iOS bundles (`npx expo export`) | Both build |

`npm run typecheck` gives no errors and `npm test` passes.

## Fix in this assignment

With no internet, Home showed a spinner for about 7.5 seconds before the error. The Supabase client tries a failed read again after 1, 2 and 4 seconds by default. I set `db: { retry: false }` in `utils/supabase.ts`, because the screens already have Try Again. The error now shows after about 0.6 seconds, and Try Again still loads the data.

There is one slower case. If the saved login has expired, the client first tries to renew it for about 25 seconds, and every request waits for that. `withTimeout` shows the error after 8 seconds.

## More evidence

The screenshots below are from one run of this app. The other error cases are in the folders where I built them: [no connection and empty category](../assignment15/README.md#screenshots), [wrong password](../assignment17/README.md#screenshots), [profile offline](../assignment18/README.md#screenshots) and [two accounts](../assignment19/README.md#screenshots).

## AI review

I used AI to help build and review this project.

- **Accepted:** it pointed out the hidden retries above. I timed the offline screen before and after the change: 7.5 seconds and 0.6 seconds.
- **Rejected:** saving the cart in AsyncStorage so it survives a restart. This set asks for an in-memory cart, and a saved cart would also have to be removed safely when another student signs in.

## Limits

- The cart is lost when the app is closed.
- AsyncStorage is not encrypted, so this is not a full production setup.
- No password reset, checkout, orders or payments.
- Stock is in the database, but the cart does not check it.
- Product images come from Unsplash links. If one fails, the card shows the first letters of the name.

## Screenshots

| Guest cart | Profile | Signed in, cart kept |
| --- | --- | --- |
| ![Guest cart](screenshots/1-guest-cart.png) | ![Profile](screenshots/2-profile.png) | ![Signed in, cart kept](screenshots/3-home-signed-in.png) |

| After logout | Email confirmation on | No .env |
| --- | --- | --- |
| ![After logout](screenshots/4-home-after-logout.png) | ![Email confirmation on](screenshots/5-confirm-email.png) | ![No .env](screenshots/6-not-configured.png) |

## Viva answers

1. Why is form validation not authentication? Validation only checks how the text looks. Anyone can type a valid email. Only the server can check that the password belongs to that account.
2. User and session? The user is the account. The session is the proof that this device is signed in, with an access token and a refresh token. After signup with email confirmation there is a user but no session.
3. Why never ship a service-role key? Everything in the app bundle can be read by anyone who downloads it. That key skips RLS, so they could read and change everything.
4. Why getUser after getSession? `getSession` reads local storage, which can be old or changed. `getUser` asks the auth server.
5. Why is a route guard not a substitute for RLS? The guard only hides a screen. Someone can call the API without the app. RLS runs in the database, so it applies to every request.
6. Session and cart persistence? The session is saved on the device and comes back after a restart. The cart is in memory and does not.
7. What if email confirmation is on? Signup returns a user with no session. The app says to check the email and keeps the profile closed.
8. Why clear the cart and profile on logout? The next person on the same phone should not see what the last one bought or who they are.

## Demo

--video--
