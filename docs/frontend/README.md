# GEDAMAK frontend

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, `motion`, `lucide-react`, `@supabase/supabase-js`.
It integrates with the backend **only** through `API_CONTRACT.md` on `origin/codex-backend`.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the two public values
npm run dev                  # http://localhost:3000
```

Checks:

```bash
npm run typecheck
npm run lint
npm run build
```

## Configuration

| Variable | Contract name | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `SUPABASE_URL` | The **new** GEDAMAK project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `SUPABASE_PUBLISHABLE_KEY` | Publishable (or legacy anon) key only |
| `NEXT_PUBLIC_GEDAMAK_MODE` | — | Optional. `mock` forces demo mode |

Every `NEXT_PUBLIC_` value ships to the browser. Never set a service-role key, secret key, database password
or JWT secret here.

### Demo mode

With no Supabase values (or `NEXT_PUBLIC_GEDAMAK_MODE=mock`), the app runs on a local adapter
(`src/lib/api/mock-adapter.ts`) that follows the contract's rules and error codes. A banner on every screen
says so. Data stays in that browser; two tabs stay in sync, so you can show a customer tab and an agent tab.
Demo accounts: `client@gedamak.demo` and `agent@gedamak.demo`, password `demo1234`.

The mode is fixed by configuration. When Supabase is configured, a failed request shows an error and **never**
falls back to demo data.

## Architecture

```
src/lib/api/types.ts            contract types (queues, tickets, statuses)
src/lib/api/supabase-adapter.ts real integration: Auth, REST, RPC, Realtime
src/lib/api/mock-adapter.ts     demo-only adapter (isolated)
src/lib/api/errors.ts           PT401/403/404/409 + Auth error mapping
src/lib/hooks/live.ts           subscribe → read after SUBSCRIBED → reconcile by id
src/lib/i18n/                   fr / ar dictionaries, RTL, persisted language
src/components/ticket/          the digital ticket
src/app/                        routes (/, /login, /register, /app, /operator, /admin, …)
```

## Deploy on Vercel

1. Import the repository and pick the branch to deploy (after it's approved).
2. Framework preset: Next.js. Build command `next build`. No extra server needed.
3. Environment variables: set the two `NEXT_PUBLIC_SUPABASE_*` values for Production and Preview.
4. In Supabase → Authentication → URL configuration:
   - Site URL: `https://<your-domain>`
   - Redirect URLs: `https://<your-domain>/app`, `https://<your-domain>/reset-password`
     (and the same paths on `http://localhost:3000` for local testing).

## What's missing on the backend

See [`BACKEND_REQUESTS.md`](./BACKEND_REQUESTS.md).
