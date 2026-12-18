# React Native Assignments - CampusStore

These are my React Native assignments for the course. I build one app, CampusStore, across ten assignments with Expo Router. From Assignment 6 it uses Supabase / PostgreSQL.

## Assignments

Weeks 1 and 2: UI, navigation and FlatList

| Folder | Tag | What I did |
| --- | --- | --- |
| [`assignment1/`](assignment1/) | `assignment-1` | Static Home screen with SafeAreaView, a header row, a search box and a ScrollView |
| [`assignment2/`](assignment2/) | `assignment-2` | Controlled search with a Clear button, typed categories, a reusable CategoryCard, tap alert |
| [`assignment3/`](assignment3/) | `assignment-3` | Stack and Tabs, dynamic `category/[id]` route, not-found screen |
| [`assignment4/`](assignment4/) | `assignment-4` | Typed products linked by category, reusable ProductCard, ADD alert |
| [`assignment5/`](assignment5/) | `assignment-5` | Two-column FlatList with header and empty component, empty state different from not-found |

Week 3: Supabase backend and live data

| Folder | Tag | What I did |
| --- | --- | --- |
| [`assignment6/`](assignment6/) | `assignment-6` | Tables `category` and `products`, primary and foreign keys, check constraints, RLS on |
| [`assignment7/`](assignment7/) | `assignment-7` | Seed script (6 categories, 18 products) and 7 SQL query exercises |
| [`assignment8/`](assignment8/) | `assignment-8` | Read-only grants and policies, Postman requests, denied guest write |
| [`assignment9/`](assignment9/) | `assignment-9` | Supabase SDK, `utils/supabase.ts`, live categories on Home |
| [`assignment10/`](assignment10/) | `assignment-10` | Live products with `Promise.all`, `maybeSingle` and `eq`, odd-count grid fix, `src/data/` removed |

In-class work

| Folder | What I did |
| --- | --- |
| [`inclass-cart/`](inclass-cart/) | Class 5 cart feature on top of Assignment 10: CartContext with derived totals, floating cart bar, cart screen, remove and clear, bill summary |

## Run one of them

```bash
cd assignment10
cp .env.example .env   # Assignments 9 and 10 and inclass-cart: add your Supabase URL and publishable key
npm install
npx tsc --noEmit
npx expo start -c
```

No `.env` file, database password or secret key is committed in this repository. The `.env.example` files are blank.
