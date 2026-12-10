# Frontend → backend: missing interfaces

Status against `origin/codex-backend` commit `3e0d742` (API_CONTRACT.md v1), checked 2026-12-10.

The frontend implements **everything API_CONTRACT.md v1 defines** and nothing more. The items below are
needed for the full GEDAMAK brief but do not exist in the contract. The frontend has **not** invented any of
them; the UI either hides the feature or says plainly that it is not published yet. They are listed for
Codex to decide on. The shapes are suggestions, not requirements.

## 0. Migration not on the branch (blocking every real test)

`API_CONTRACT.md` says "the Supabase migration implements it", but `codex-backend` only contains
`API_CONTRACT.md`, `.gitignore` and `README.md`. Until the migration is applied to the new GEDAMAK Supabase
project, every REST/RPC call returns a PostgREST "relation/function not found" error.

## 1. Queue position, waiting count, now serving (customer ticket)

The contract says: *"This API exposes ticket numbers, with no estimate of wait time or position."* Customers can
read only their own tickets, so they cannot see who is being served or how many people are ahead.

Needed for "N people ahead / estimated wait / now serving" on the ticket:

- a public, PII-free view, e.g. `public.queue_state(queue_id, now_serving_number, waiting_count, updated_at)`,
  published to Realtime; **or**
- an RPC `ticket_position(p_ticket_id uuid) → { ahead int, now_serving_number int|null, estimated_wait_minutes int|null }`
  scoped to the ticket owner.

## 2. Roles (customer / employee / institution admin)

Operator membership lives in `private.queue_operators`, which clients cannot read. The frontend can only
infer "operator" by seeing other users' tickets (it uses that only to show menu links; the RPCs still enforce
access with PT403). Needed:

- `my_operator_queues()` → `uuid[]` (or a view limited to `auth.uid()`), and
- a role source for institution admins, e.g. `my_roles()` → `{ role: 'customer'|'employee'|'admin', institution_id? }[]`.

## 3. Institutions and services

The brief asks for institution → service discovery with category, address, opening hours and description.
The contract has only `queues(name, is_open, …)`, so the UI lists queues directly. Needed if the brief keeps
this: `institutions(id, name, category, address, opening_hours, description)` and
`services(id, institution_id, name)` linked to queues, with public read.

## 4. Ticket statuses `called` and `skipped`; start / skip operations

Contract lifecycle: `waiting → serving → completed`, plus `cancelled`. `serve_next` moves a ticket straight to
`serving`. The brief's employee flow ("call next → start service → complete → skip") needs:

- status `called` (and `serve_next` → `called`, then `start_service(p_ticket_id)` → `serving`), and
- `skip_ticket(p_ticket_id)` → status `skipped` (terminal).

The frontend status maps are typed from the contract, so adding a status is a small frontend change once it
is documented.

## 5. Admin statistics and management

There is no admin role, statistics endpoint or queue/operator management API (contract: "administrative
database operations with no client endpoint"). Today the frontend computes real aggregates in the browser from
the ticket rows an operator may read. For an institution dashboard, the frontend needs, for example:

- `queue_stats(p_from timestamptz, p_to timestamptz)` → per queue: issued, waiting, serving, completed,
  cancelled, avg wait (created → serving), avg service (serving → completed), hourly counts;
- `set_queue_open(p_queue_id, p_is_open)`; operator assignment RPCs (admin only).

Average wait and average service duration cannot be computed exactly from the current columns: a ticket has
only `created_at` and `updated_at`, so the time it moved to `serving` is lost once it completes. A
`served_at` / `completed_at` pair (or a `queue_events` table) would fix that.

## 6. Auth configuration (Supabase dashboard, not code)

- Site URL and redirect URLs must include the deployed origin plus `/app` (sign-up confirmation) and
  `/reset-password` (password recovery). See `docs/frontend/README.md`.
