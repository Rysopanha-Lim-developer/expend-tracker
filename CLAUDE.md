# CLAUDE.md — MoneyGuard

Instructions for any new Claude session working in this repository. Read this whole file first.


## 1. What this project is

**MoneyGuard** is a mobile-first personal expense tracker for at most 5 users. Users record an expense (category, amount in **USD or KHR**, date, optional note) and review spending by day / week / month with a bar chart and a category donut. USD and KHR totals are always separate; there is no currency conversion.

- One **Next.js 16.4 (App Router) + React 19 + TypeScript** project: pages and server API live together.
- **Supabase Postgres** accessed directly with `pg` (no Supabase client SDK, no Supabase Auth).
- Styling: Tailwind CSS 4 via PostCSS plus custom CSS in `src/app/globals.css`.
- Validation: **Zod 4**. Passwords: **bcryptjs**. JWT: **jose**.

### Current status (keep this section up to date)

| Area | State |
|---|---|
| Frontend (analyze / add / account, charts, ranges) | Done |
| Accounts: register, login, refresh, logout, route protection | Done, tested end to end |
| Login / registration rate limiting | Done (Postgres-backed) |
| Expenses | **Still browser `localStorage` only**, scoped per user. `expenses` table exists but is unused |
| Expense API (`/api/expenses`) | **Not started — this is the next step** (see §9) |
| Deployment | Not done (Vercel planned) |

## 2. Before writing code

- **This is Next.js 16, which differs from older Next.js.** Before using any Next.js API, read the matching guide in `node_modules/next/dist/docs/` (start at `index.md`). Notable differences already in this codebase:
  - Request interception is `src/proxy.ts` exporting `proxy()` — **not** `middleware.ts`.
  - Page `searchParams` is a **Promise** and must be awaited (see `src/app/login/page.tsx`).
  - Dev resources are blocked for non-localhost hosts unless listed in `allowedDevOrigins`.
- **Do not create `AGENTS.md`.** `agentRules: false` in `next.config.ts` stops `next dev` generating it; keep that setting. This file and the quick reference below replace it.
- Zod is **v4**: use `z.email()`, `z.uuid()`, `z.strictObject()`. Checks run in chain order, so normalize before validating (`z.string().trim().toLowerCase().pipe(z.email())`), never `z.email().trim()`.
- The React hooks lint rule `react-hooks/set-state-in-effect` is on. Do not call `setState` synchronously inside `useEffect`; derive values or pass them as props instead.
- Design docs (git-ignored, local only — read them, never commit them):
  - `backend-plan.md` — **authoritative** backend design: decisions log, schema, auth, API draft, open items.
  - `PROJECT_PLAN.md` — original product/MVP plan. Its "use Supabase Auth" line is **outdated**; the project uses its own auth.
  - `docs/PROJECT_OVERVIEW.md` — plain-language map of the whole project for the owner (mind map, history, flows, status).

### Next.js 16 docs quick reference

The docs bundled with the installed version are the source of truth (they match `next@16.4.5` exactly). Paths below are relative to `node_modules/next/dist/docs/`; this project uses the **App Router**, so ignore `02-pages/`. Search for anything else with `grep -ril "<term>" node_modules/next/dist/docs/01-app`.

| Topic | Where it matters here | Doc |
|---|---|---|
| What changed in v16 | Any Next.js API you are unsure about | `01-app/02-guides/upgrading/version-16.md` |
| Proxy (replaces middleware) | `src/proxy.ts` | `01-app/01-getting-started/16-proxy.md`, `01-app/03-api-reference/03-file-conventions/proxy.md` |
| Route handlers | `src/app/api/**/route.ts`, upcoming `/api/expenses` | `01-app/01-getting-started/15-route-handlers.md`, `01-app/03-api-reference/03-file-conventions/route.md` |
| Dynamic segments (`[id]`, async `params`) | `/api/expenses/[id]` | `01-app/03-api-reference/03-file-conventions/dynamic-routes.md` |
| Pages, `searchParams` | `src/app/*/page.tsx` | `01-app/03-api-reference/03-file-conventions/page.md` |
| Request / response helpers | Cookies in auth routes | `01-app/03-api-reference/04-functions/next-request.md`, `next-response.md`, `cookies.md`, `headers.md` |
| Authentication patterns | Auth design, `requireUser` | `01-app/02-guides/authentication.md`, `01-app/02-guides/data-security.md` |
| Fetching / mutating data, caching | Frontend data layer for expenses | `01-app/01-getting-started/06-fetching-data.md`, `07-mutating-data.md`, `08-caching.md`, `01-app/02-guides/client-side-data-fetching/index.md` |
| Route segment config (`dynamic`, `runtime`) | Forcing routes dynamic / Node runtime | `01-app/03-api-reference/03-file-conventions/02-route-segment-config/` |
| Redirects, router hooks | `/login?next=`, `router.push` | `01-app/02-guides/redirecting.md`, `01-app/03-api-reference/04-functions/redirect.md`, `use-router.md`, `use-search-params.md` |
| Errors and loading states | Future error/loading UI | `01-app/01-getting-started/10-error-handling.md`, `01-app/03-api-reference/03-file-conventions/error.md`, `loading.md` |
| Environment variables | `.env.local`, `src/lib/env.ts` | `01-app/02-guides/environment-variables.md` |
| Instrumentation | `src/instrumentation.ts` | `01-app/02-guides/instrumentation.md` |
| `next.config.ts` options | `allowedDevOrigins`, `agentRules` | `01-app/03-api-reference/05-config/01-next-config-js/index.md`, `allowedDevOrigins.md`, `agentRules.md` |
| Metadata, manifest, icons, fonts | `layout.tsx`, `public/manifest.json` | `01-app/01-getting-started/14-metadata-and-og-images.md`, `01-app/03-api-reference/03-file-conventions/01-metadata/manifest.md`, `01-app/01-getting-started/13-fonts.md` |
| PWA | Install support on Android / desktop | `01-app/02-guides/progressive-web-apps.md` |
| TypeScript, ESLint config | `tsconfig.json`, `eslint.config.mjs` | `01-app/03-api-reference/05-config/02-typescript.md`, `03-eslint.md` |
| Deploying, production checklist | Vercel deployment (not done yet) | `01-app/01-getting-started/17-deploying.md`, `01-app/02-guides/production-checklist.md` |

## 3. Commands

```bash
npm install
npm run dev                 # http://localhost:3000
npm run dev -- -H 0.0.0.0   # reachable from a phone on the same Wi-Fi (needs ALLOWED_DEV_ORIGINS)
npm run build               # production build (also type-checks)
npm start                   # serve the production build
npm run lint                # eslint
npx tsc --noEmit            # type-check only
```

There is **no test suite**. Verify changes with lint + `tsc` + `npm run build`, then exercise the real app (see §7).

`npm run build` rewrites `next-env.d.ts` (`.next/dev/types` → `.next/types`). Revert it with `git checkout -- next-env.d.ts` before committing.

## 4. Configuration

`.env.local` (git-ignored, contains secrets). Template: `.env.example`.

| Variable | Purpose |
|---|---|
| `DB_URL` | Supabase **session pooler** URL (`postgres.<ref>@aws-…pooler.supabase.com:5432`). The direct DB host is IPv6-only and unreachable from this machine and from Vercel |
| `DB_SSL_CA` | Supabase root CA (PEM, `\n` escaped). TLS verification is always on |
| `JWT_SECRET` | ≥ 32 bytes, signs access tokens |
| `ALLOWED_DEV_ORIGINS` | Optional, comma-separated LAN IPs allowed to use `npm run dev` from other devices |

Rules:
- **Never print secret values** (`DB_URL`, `DB_SSL_CA`, `JWT_SECRET`, passwords). When debugging config, print lengths, host suffixes, or booleans only.
- Server secrets must never use the `NEXT_PUBLIC_` prefix.
- Env vars are read through `src/lib/env.ts`, which throws when one is missing.

## 5. Architecture

```
src/
├── proxy.ts                  Runs before requests. Verifies the mg_access JWT for private paths:
│                             pages /analyze /add /account; APIs /api/expenses /api/account /api/auth/session.
│                             No token + refresh cookie → /session-refresh. Neither → /login?next=…  APIs → 401.
├── instrumentation.ts        Pings the DB once on server start (logs and continues on failure)
├── app/
│   ├── page.tsx              Public landing page
│   ├── login/ register/      Server pages rendering auth-page.tsx
│   ├── auth-page.tsx         Sign-in / sign-up form (client). Uses method="post" so credentials never hit the URL
│   ├── session-refresh/      Client page: POST /api/auth/refresh (retries once), then returns to ?next
│   ├── analyze/ add/ account/  Each renders <TrackerApp route="…"/>
│   ├── tracker-app.tsx       The whole tracker UI (~1075 lines): charts, add/edit form, account screen,
│   │                         localStorage persistence keyed moneyguard.expenses.v2:<userId>
│   ├── service-worker-cleanup.tsx  Unregisters the old /sw.js from earlier installs
│   └── api/auth/             register, login, refresh, logout, session route handlers
└── lib/
    ├── db.ts                 Single global pg Pool (max 5). Strips sslmode params so the explicit CA applies
    ├── env.ts, http.ts       Env access; JSON error helpers (errorResponse, validationErrorResponse, readJson)
    ├── auth/
    │   ├── password.ts       bcrypt cost 12, dummy hash for unknown emails (timing-safe)
    │   ├── tokens.ts         HS256 access JWT (10 min, sub = user id); random refresh token, SHA-256 hashed
    │   ├── cookies.ts        mg_access / mg_refresh: HttpOnly, SameSite=Lax, Secure in production, path /
    │   ├── require-user.ts   requireUser(request) → { userId } or throws AuthError. Use in every private route
    │   └── rate-limit.ts     Postgres-backed limits (see below)
    ├── data/users.ts         All SQL for public.users
    └── validation/           Zod schemas: auth.ts, expense.ts, constants.ts (CATEGORIES, CURRENCIES, NOTE_MAX)
db/migrations/                Hand-written SQL, applied manually (see §6)
```

### Auth model
- Login identifier: **email** + **exactly six digits** password. Registration also takes a username (3–20 of `a-z0-9_`, lowercased).
- Registration does not sign the user in; it redirects to `/login?registered=1`.
- Refresh tokens rotate on every use; only the hash is stored on `users`. **One session per user**: a new login replaces the previous refresh token.
- Login returns one generic `invalid_credentials` error for wrong email or wrong password.

### Rate limiting (`src/lib/auth/rate-limit.ts`, table `login_attempts`)
| Key | Limit | Lock |
|---|---|---|
| `login-email:<email>` | 5 failures / 15 min | 15 min |
| `login-ip:<ip>` | 20 failures / 15 min | 15 min |
| `register-ip:<ip>` | 5 attempts / hour | 1 hour |

Lock is checked **before** bcrypt; locked requests get `429 too_many_attempts` + `Retry-After`. Success clears only the email key. IP comes from `x-forwarded-for` / `x-real-ip` (trustworthy only behind Vercel or another proxy). Locally all requests share one IP key (`::1` or `unknown`); clear rows in `login_attempts` to unlock.

### Money and dates
- Amounts are **integers in minor units**: USD in cents, KHR in whole riel. Never use floats for money.
- `spent_on` is a date-only `YYYY-MM-DD`. Frontend weeks start on **Sunday**.

## 6. Database

Tables in `public` (all have **RLS enabled with no policies**, and no grants to `anon`/`authenticated`, so the Supabase Data API cannot reach them):

| Table | Columns | Notes |
|---|---|---|
| `users` | id uuid, username, email, password_hash, refresh_token_hash, refresh_token_expires_at, created_at | unique username, unique email, email must be lowercase |
| `expenses` | id uuid, user_id → users ON DELETE CASCADE, category, amount_minor bigint, currency, note, spent_on date, created_at | CHECKs: amount > 0, six categories, USD/KHR, note ≤ 140 |
| `login_attempts` | key PK, attempts, window_started_at, locked_until | from migration 002 |

**Critical:** the app connects as `postgres`, which **bypasses RLS**. Every query touching user data must filter by the user id taken from the verified token (`requireUser`), never from the request body, URL, or query. Edit/delete statements must include `user_id` in the `WHERE` clause.

Other rules:
- Parameterized queries only (`$1, $2`), never string-built SQL.
- Migrations: add a numbered file in `db/migrations/`, then apply it inside a transaction with a small one-off Node script using `@next/env` + `pg` (same SSL setup as `db.ts`). **Ask the owner before applying any migration** and report exactly what changed.
- Applied: `002_login_attempts.sql`. **Not applied:** `001_username_lowercase.sql`.
- The repo has no SQL that recreates `users` / `expenses`; inspect `information_schema` / `pg_constraint` when you need the live schema.

## 7. Testing and verification

1. `npm run lint`, `npx tsc --noEmit`, `npm run build` must all pass.
2. Exercise the real flow, ideally against the **production build** (`npm run build && npx next start -p <port>`), with `curl` or the built-in browser:
   - register → login (wrong + right password) → `/api/auth/session` → refresh (old token must then fail) → logout.
   - Protected page without cookies must redirect to `/login?next=…`.
3. Test accounts: use emails ending in **`@example.invalid`** and usernames starting with `mg_test_`. Generate random six-digit passwords, keep them in the scratchpad, never in chat.
4. **Always clean up** afterwards: delete the test users and their `login_attempts` rows, and confirm the counts. Stop any server you started (find it by port with `ss -ltnp`; `pkill -f "next start"` does not match the `next-server` process).
5. Phone / LAN testing works only with `npm run dev` (production cookies are `Secure` and phones drop them on `http://`). See README "Testing from a phone".

## 8. Working with the owner

- The owner is learning how the project works. Explain what changed and why in plain language; prefer tables and short sections. Diagrams help.
- When testing in the browser, show the Browser pane so the owner can watch live.
- **Git:** never commit unless asked. When asked on `main`, create a short-lived branch, commit there, then fast-forward `main` only when the owner says so, and delete the merged branch. **The owner pushes to GitHub themselves** — do not push.
- Keep private notes private: `PROJECT_PLAN.md`, `backend-plan.md`, and `docs/` are git-ignored on purpose.
- When architecture, flows, tables, env vars, or status change, update `docs/PROJECT_OVERVIEW.md`, §1 status here, and the README where relevant.
- Ask before anything that touches the live database schema or deletes data you did not create in this session.

## 9. Next step (agreed 15 Dec 2026)

**Build the expense API**, in this order:

1. **Fix the date check** in `src/lib/validation/expense.ts`: `spentOnSchema` compares against today's **UTC** date, so between 00:00 and 07:00 in Cambodia (UTC+7) today's expenses are rejected as "in the future". Allow at least the latest timezone's "today" (e.g. compare against UTC+14) or accept a client local date with a bounded tolerance.
2. **Route handlers** (protected by `proxy.ts` already, but each must also call `requireUser`):
   - `GET /api/expenses?currency=&from=&to=&limit=` → `expenseListQuerySchema`; half-open ranges (`spent_on >= from AND spent_on < to`); order by `spent_on desc, created_at desc`.
   - `POST /api/expenses` → `expenseInputSchema`; DB generates the id.
   - `PATCH /api/expenses/[id]` and `DELETE /api/expenses/[id]` → `idParamSchema` + `user_id` in `WHERE`; a foreign id returns 404.
   - Put the SQL in `src/lib/data/expenses.ts`, mirroring `users.ts`.
3. **Frontend data layer:** replace `localStorage` in `tracker-app.tsx` with API calls through one small client module. On `401`, call `/api/auth/refresh` once and retry; if that fails, go to `/login?next=…`.
4. Decide with the owner: importing existing `localStorage` expenses, what "Clear data" means on the server, week start (Sunday vs Postgres Monday), one vs multiple sessions per user.

## 10. Known issues and open decisions

- One session per user (phone and laptop sign each other out). Switching to a `refresh_tokens` table would fix it.
- `users.username`, `email`, `password_hash` default to `''` in the database; dropping those defaults is recommended.
- Expenses saved before accounts existed (unscoped `moneyguard.expenses.v2` / `.v1` keys) are no longer read.
- The tracker trusts `moneyguard.active-user` in `localStorage` without re-checking the session; becomes moot once expenses come from the API.
- `login_attempts` rows are never pruned (fine at this scale).
- Deleting a single expense uses `window.confirm`, while "Clear data" uses the custom dialog.
