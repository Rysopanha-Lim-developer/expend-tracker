# MoneyGuard

Mobile-first personal expense tracker built with Next.js 16, React 19, and TypeScript.
Styling uses Tailwind CSS 4 through its PostCSS integration, with small custom CSS details for gradients and chart rendering.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a browser. Use the bottom navigation to switch between Analyze, Add, and Account.

## Current frontend phase

- Add, edit, and delete expense records.
- Review daily, weekly, and monthly spending with USD and KHR kept separate.
- View spending in a bar chart and category pie chart.
- Expense records and the last-used currency are stored in this browser's local storage as a temporary frontend preview.
- A PWA manifest, icon, and service worker are included for Android and desktop installation support.

Email and six-digit password registration/login now use Supabase Postgres. Access tokens use HttpOnly cookies, and refresh tokens are stored as hashes in the user row and rotated by the refresh route. Expense records still use browser storage, namespaced by signed-in user ID, until the expense API and server sync are implemented. Configure `DB_URL`, `DB_SSL_CA`, and `JWT_SECRET` in a server-only environment before using database-backed auth.

Login and registration are rate limited in Postgres (`public.login_attempts`, created by `db/migrations/002_login_attempts.sql`): 5 failed logins per email and 20 per IP within 15 minutes lock that key for 15 minutes, and registration allows 5 attempts per IP per hour. Apply the migration before running the app.
