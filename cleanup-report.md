# Smart Pantry — Codebase Cleanup Report

Date: 2026-12-02 · Branch: `main` (clean at start, HEAD `9bd19cb`) · Stack: Next.js 16.3.5 (App Router, Turbopack), React 19, TypeScript, Tailwind 4, Radix/shadcn UI, Supabase, AI SDK + Groq, Node's built-in test runner.

## Baseline (before any change)

| Check | Command | Result |
|---|---|---|
| Typecheck | `npx tsc --noEmit` | ✅ pass |
| Unit tests | `npm test` (chat-guardrails) | ✅ 7 pass, 1 skipped (live eval) |
| Recipe tests | `node --test lib/recipes.test.ts` | ❌ crash: `Cannot find package '@/lib'` (not wired into `npm test`) |
| Lint | `npx eslint` | ❌ 19 errors, 4 warnings (14 errors come from `brag-output/work/*.js`) |
| Build | `npx next build` | ✅ pass, 18 routes; ⚠ "`middleware` file convention is deprecated" |

---

## 1. Safe to remove

| # | Location | What it is | Evidence | Action | Risk |
|---|---|---|---|---|---|
| S1 | `package.json`: `cmdk`, `@radix-ui/react-avatar`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-popover`, `@radix-ui/react-toast` | UI packages | Zero imports in `app/ components/ lib/`, no dynamic imports, nothing in `package-lock.json` depends on them. Toasts use `sonner`. | `npm uninstall` | Low |
| S2 | `components/ui/separator.tsx`, `components/ui/switch.tsx` (+ `@radix-ui/react-separator`, `@radix-ui/react-switch`) | shadcn wrappers | Zero imports anywhere; not a Next.js convention file; the only "Separator" hit is `SelectSeparator` in `select.tsx`, which uses `@radix-ui/react-select`. Regenerable with the shadcn CLI. | Delete files, uninstall the two packages | Low |
| S3 | `types/index.ts`: `User`, `ChatMessage`, `DashboardStats`, `InsightData` | Type aliases | Never imported. `ChatMessage` was superseded by AI SDK `UIMessage` in `32bd540`; Supabase supplies its own user type. | Delete | Low |
| S4 | `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` | create-next-app boilerplate | Not referenced in code, CSS or README. App icon is `app/icon.svg`. | Delete | Low |
| S5 | `app/(app)/dashboard/page.tsx:90` `todayRecipe` | Unused variable | Lint warning; never read. | Delete line | Low |
| S6 | `app/(app)/shopping/page.tsx:21` `PantryItem` | Unused type import | Lint warning. | Delete | Low |
| S7 | `{app/…` folder in the repo root (untracked) | Empty folders left by a broken `mkdir -p {app/{…}}` brace expansion | Untracked by git, 0 files inside. | Delete | Low |

## 2. Potentially redundant — needs verification (not changed)

| # | Location | Notes | Recommendation | Risk |
|---|---|---|---|---|
| P1 | `brag-output/` (tracked, includes `.mp4`, `.wav`, PNG stills, Puppeteer scripts, its own `package-lock.json`) | Portfolio video output, not app code. Adds binary weight to git and caused 14 lint errors. | I only excluded it from ESLint. Decide whether to move it out of the repo or add it to `.gitignore`. | Low (your call) |
| P2 | `app/design-studio/*` (~1,280 lines) | Design-concept preview tool from the latest feature commit. Routed at `/design-studio`, only reachable after login, not linked from the nav. `globals.css` cites it as the WCAG contrast check. | Keep for now. Delete or gate it once the redesign is final. | Medium |
| P3 | `types/index.ts`: `SavedRecipe`, `Purchase` | Unused in code, but they mirror the `saved_recipes` / `purchases` tables in `supabase/schema.sql`. | Keep as long as those tables exist. | — |
| P4 | `components/ui/card.tsx` `CardFooter`, `CardDescription`; `badgeVariants`, `ButtonProps` exports | Unused parts of shadcn kits that *are* used | Keep. They belong to the component API. | — |

## 3. Worth refactoring

| # | Location | Issue | Action taken | Risk |
|---|---|---|---|---|
| R1 | `lib/recipes.ts` → `getTopRecipes` | Importing the client fetch layer (`@/lib/recipe-api`) into the pure matcher is the only thing that stops `recipes.test.ts` from running under Node. | Moved `getTopRecipes` into `lib/recipe-api.ts` (the fetch layer) and updated the dashboard import. `recipes.ts` is now pure, and its tests run and are part of `npm test`. | Low |
| R2 | `lib/recipes.ts:213-221` | Smuggled `_readyNowCount` through a cast so it could sort on it, then stripped it (lint warning). | Sort `{ match, readyNowCount }` pairs, then map to `match`. Same ordering, no cast. | Low (covered by tests) |
| R3 | `app/api/recipes/route.ts` `searchIngredient` / `searchCategory` | Two functions that differ only in a query key. | Merged into one `searchMeals(params)`. | Low |
| R4 | `middleware.ts` | Next 16 deprecated the `middleware` convention (build warning; `node_modules/next/dist/docs/.../version-16.md`). | Renamed to `proxy.ts` with a `proxy` export. Logic is unchanged. | Medium → verified at runtime |
| R5 | `components/ui/input.tsx`, `textarea.tsx` | Empty `interface X extends …{}` (lint error `no-empty-object-type`). | Changed to a `type` alias. The exported name stays the same. | Low |
| R6 | `eslint.config.mjs` | Lints the generated `brag-output/` scripts. | Added `brag-output/**` to `globalIgnores`. | Low |
| R7 | Auth check duplicated in `api/chat` and `api/recipes`; RATE_LIMITED/Timeout → HTTP mapping duplicated in `api/recipes` and `api/cookbooks` | Small duplication, about 1–10 lines each | **Not changed.** Two call sites don't justify a shared abstraction yet. Extract one if a third route appears. | — |
| R8 | `lib/db/pantry.ts` vs `lib/db/shopping.ts` | Near-identical CRUD shapes | **Keep.** The explicit per-table functions are easy to read, and a generic repository would add indirection. | — |

## 4. Keep as-is (looked suspicious, is required)

- `@supabase/supabase-js`: never imported directly, but it is a **peer dependency of `@supabase/ssr`**.
- `react-dom`, `@types/*`, `typescript`, `@tailwindcss/postcss`: needed by the framework and toolchain.
- Page and route exports (`default`, `GET`, `POST`, `config`): Next.js file conventions.
- `lib/demo.ts` with the `isDemoMode()` branches in `lib/db/*`: used by the "Try the demo" feature.
- `lib/data.ts` `SAMPLE_RECIPES` / `SAMPLE_COOKBOOKS`: offline demo fallbacks.
- `test:chat-eval` script: opt-in live LLM eval (`CHAT_EVAL=1`).

## 5. Potential bugs / technical debt (not changed)

| # | Location | Issue | Risk |
|---|---|---|---|
| B1 | `app/(app)/insights/page.tsx:47-48`, `profile/page.tsx:46-47` | `if (!user) return` runs before `setLoading(false)`, so a missing user leaves the skeleton up forever. Unlikely in practice because the proxy redirects anonymous users. | Low |
| B2 | `assistant/page.tsx:130`, `insights/page.tsx:59`, `profile/page.tsx:60` | 3 `react-hooks/set-state-in-effect` lint errors from `useEffect(() => { load() }, [load])`. The state is set after `await`, so this is mostly a conservative rule. A proper fix means restructuring data loading (e.g. the `.then` pattern the other pages use, or a data hook). Left alone to avoid behaviour changes. | Medium to fix |
| B3 | `app/(app)/cookbooks/page.tsx:117` | `<img>` instead of `next/image` (lint warning). Covers come from an external host, and `next.config.ts` allows `hostname: '**'`, which is very broad. | Low |
| B4 | `.gitignore` `.env*` | This also ignores `.env.example`, so people who clone the repo don't get the template. Consider adding `!.env.example`. | Low |
| B5 | `app/auth/signup/page.tsx` | Doesn't use the redesigned `components/auth-ui.tsx` pieces that login uses, so the two pages are visually inconsistent. This is a UI decision, so I didn't touch it. | — |
| B6 | `next.config.ts` `remotePatterns: hostname '**'` | Lets the image optimizer proxy any HTTPS host. Narrow it to `www.themealdb.com` and `covers.openlibrary.org`. | Medium (security hygiene) |

---

## Changes made (uncommitted; deletions and the rename are staged)

S1–S7 and R1–R6 above. 12 files modified, 7 deleted, 1 renamed: **+32 / −316 lines**, **7 npm packages removed**.

## After vs. before

| Check | Before | After |
|---|---|---|
| `npx tsc --noEmit` | ✅ | ✅ |
| `npm test` | 7 tests (recipes suite not run, and broken) | **13 tests, all pass** (recipes suite fixed and wired in) |
| `npx eslint` | 19 errors, 4 warnings | **3 errors, 1 warning** (remaining: B2 and B3, deliberately untouched) |
| `npx next build` | ✅ + middleware deprecation warning | ✅, **no warnings**, same 18 routes |
| Runtime: proxy auth (dev server :3000) | — | anon `/dashboard` and `/pantry` → 307 `/auth/login` ✅ · `/auth/login` 200 ✅ · demo cookie `/dashboard` 200 ✅ · anon `/api/recipes` 401 ✅ |

**Not verified at runtime:** live TheMealDB / Open Library calls. The running dev server's outbound `fetch` fails for *both* the changed recipes route and the unchanged cookbooks route, which points to that process's network environment rather than these changes. Direct Node fetches to TheMealDB return 200, and `searchMeals` produces the same query strings as the two functions it replaced. Re-check `/recipes` once the dev server has network access.

## Left for you to decide

P1 (`brag-output/` in git), P2 (`/design-studio`), B1–B6.
