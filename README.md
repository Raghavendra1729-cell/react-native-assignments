# React Native Assignments - CampusStore (Assignments 1-10)

Progressive React Native + Expo Router + Supabase/PostgreSQL assignments building **CampusStore**, a campus-essentials browsing app across Weeks 1-3.

## Assignments Directory

### Weeks 1-2 - Core UI, Navigation & FlatList
| Folder | Tag | Topic |
| --- | --- | --- |
| [`assignment1/`](assignment1/) | `assignment-1` | Static CampusStore Home screen (`SafeAreaView`, Flexbox header row, search `TextInput`, `ScrollView`, `StyleSheet.create`) |
| [`assignment2/`](assignment2/) | `assignment-2` | Controlled search preview + `Clear` button, typed `Category` data, reusable `CategoryCard`, 2-column grid, and tap alert |
| [`assignment3/`](assignment3/) | `assignment-3` | Root `Stack` + `(tabs)` navigation (`Home` / `Explore`), dynamic `src/app/category/[id].tsx`, and not-found fallback |
| [`assignment4/`](assignment4/) | `assignment-4` | Typed `Product` catalogue linked via `categoryId`, reusable `ProductCard`, filtered `ScrollView` listing, placeholder `ADD` alert |
| [`assignment5/`](assignment5/) | `assignment-5` | Two-column `FlatList` (`numColumns={2}`, `ListHeaderComponent`, `ListEmptyComponent`), distinct empty vs. 404 states, screenshots |

### Week 3 - Supabase/PostgreSQL Backend & Live Catalogue
| Folder | Tag | Topic |
| --- | --- | --- |
| [`assignment6/`](assignment6/) | `assignment-6` | Relational schema (`public.category`, `public.products`), identity PKs, FK (`ON UPDATE CASCADE ON DELETE RESTRICT`), nonnegative checks, RLS enabled |
| [`assignment7/`](assignment7/) | `assignment-7` | Idempotent seed script (6 campus categories, 18 products with odd counts 3 & 5) and 7 SQL query exercises with verified outputs |
| [`assignment8/`](assignment8/) | `assignment-8` | Read-only `anon`/`authenticated` `SELECT` grants, RLS policies (`is_available = true`), Postman collection, and denied guest write verification |
| [`assignment9/`](assignment9/) | `assignment-9` | `@supabase/supabase-js` SDK, `utils/supabase.ts`, `src/types/category.ts`, live `HomeScreen` fetch with cleanup guard & async UI states |
| [`assignment10/`](assignment10/) | `assignment-10` | `src/types/product.ts` (`category_id`), `Promise.all` + `maybeSingle` + `eq`, layout-only odd-count grid padding, `src/data/` removed, live screenshots |

## In-class feature
| Folder | Topic |
| --- | --- |
| [`inclass-cart/`](inclass-cart/) | Class 5 cart feature on top of the assignment 10 app: `CartContext` with derived totals, floating cart bar, cart screen with +/- and remove, clear cart with confirm, and a bill summary |

## Running Any Assignment Locally

```bash
cd assignment10
cp .env.example .env   # for assignment9 / assignment10 (add your Supabase URL & publishable key)
npm install
npx tsc --noEmit
npx expo start -c
```

> **Note:** No `.env` files, database passwords, or secret/service-role keys are committed anywhere in this repository.
