# GEDAMAK API contract

Version 1. This is the frontend integration contract. The Supabase migration implements it. A Supabase project must apply the migration before these endpoints are available.

## Client configuration and authentication

Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` to the project's public HTTPS URL and publishable key. These are logical names. Map them to the frontend framework's public environment variable names. Initialize the Supabase client with these values. Never embed a service-role key, secret key, database password, or user access token in frontend configuration.

Use Supabase Auth email and password with `signUp({ email, password })`, `signInWithPassword({ email, password })`, and `signOut()`. The client SDK handles session refresh. If email confirmation is enabled, wait for confirmation and a valid session before joining. Sign-up takes `{email,password}` and returns SDK `{data:{user,session},error}`. Sign-in returns the same envelope. Sign-out returns `{error}`. The corresponding Auth routes are `POST /auth/v1/signup`, `POST /auth/v1/token?grant_type=password`, and `POST /auth/v1/logout`. Sign-up and sign-in accept email and password JSON. Auth success responses contain the user or a token session with the user, depending on the endpoint and confirmation settings. Use the SDK to normalize these responses.

Visitors can list queues. Signed-in users can join and cancel their own tickets. Queue operators are signed-in users assigned to an individual queue by a trusted database administrator. Operators can read that queue's tickets and serve or complete them. Operator assignment and queue creation, opening, and closing are administrative database operations with no client endpoint. Auth identity comes from the JWT, never from request JSON.

## Database schema

Supabase manages `auth.users`. UUIDs are JSON strings, timestamps are UTC ISO 8601 strings, and ticket numbers are integers.

| Table | Columns | Constraints and client access |
| --- | --- | --- |
| `public.queues` | `id uuid`, `name text`, `is_open boolean`, `last_ticket_number integer`, `created_at timestamptz` | Primary key on id. Public read. Counter starts at zero. |
| `public.tickets` | `id uuid`, `queue_id uuid`, `user_id uuid`, `number integer`, `status text`, `created_at timestamptz`, `updated_at timestamptz` | Foreign keys to queues and auth users. Unique queue and number. At most one active ticket per user per queue. Readable by the owner and assigned operators. |
| `private.queue_operators` | `queue_id uuid`, `user_id uuid` | Composite primary key and foreign keys to queues and auth users. Administrative access only. |

## API

Use the publishable key in the `apikey` header and the signed-in user's access token as `Authorization: Bearer <access_token>` for authenticated calls. Supabase SDK calls supply these headers. REST reads return JSON arrays; RPCs return a single ticket object, except `serve_next` which returns JSON null when there is no waiting ticket.

| Method and path | Input | Result |
| --- | --- | --- |
| `GET /rest/v1/queues` | Optional PostgREST filters, e.g. `?is_open=eq.true&order=created_at.asc` | Array of queue rows, including closed queues unless filtered. |
| `GET /rest/v1/tickets` | Optional filters, e.g. `?queue_id=eq.<uuid>&order=number.asc` | Array of visible ticket rows. Authentication required. |
| `POST /rest/v1/rpc/join_queue` | `{"p_queue_id":"<uuid>"}` | Existing active ticket for this user and queue or a new waiting ticket. |
| `POST /rest/v1/rpc/cancel_ticket` | `{"p_ticket_id":"<uuid>"}` | Owner's ticket in cancelled status. |
| `POST /rest/v1/rpc/serve_next` | `{"p_queue_id":"<uuid>"}` | Lowest-number waiting ticket moved to serving, or null. If a ticket is already serving, returns that ticket. Operator only. |
| `POST /rest/v1/rpc/complete_ticket` | `{"p_ticket_id":"<uuid>"}` | Ticket in completed status. Operator only. |

Use `Content-Type: application/json` on RPC calls. Example ticket result:

```json
{
  "id": "347466b5-04f5-49d5-9b08-05b473914fb4",
  "queue_id": "718497df-d223-4dc5-ac97-de4fcb059d50",
  "user_id": "3f26e843-9945-4dfc-b2b7-334e60ed6063",
  "number": 12,
  "status": "waiting",
  "created_at": "2026-12-10T10:00:00Z",
  "updated_at": "2026-12-10T10:00:00Z"
}
```

## Queue lifecycle

A ticket starts as `waiting`. An operator moves it to `serving` and then `completed`. The owner may move a waiting ticket to `cancelled`. Completed and cancelled are terminal. Repeating an already successful cancel or complete returns the terminal ticket. Active means waiting or serving. Repeating join returns an active ticket even after the queue closes. Once a ticket is terminal, join is a new request. A closed queue rejects new joins but operators can drain it. Ticket numbers increase per queue and are never reused. Cancelling leaves gaps. This API exposes ticket numbers, with no estimate of wait time or position. Queue mutations serialize per queue, allowing one serving ticket at a time.

## Real-time subscriptions

Subscribe with Supabase Realtime Postgres Changes to `public.queues` for INSERT and UPDATE. Optionally filter on `id=eq.<queue_uuid>`. Signed-in users can subscribe to INSERT and UPDATE on `public.tickets` with `user_id=eq.<user_uuid>`. Operators can subscribe with `queue_id=eq.<queue_uuid>`. Ticket reads and events use the same RLS scope. Use the payload's `new` row to update by id. Once the channel reports `SUBSCRIBED`, read the current rows and reconcile by id, refreshing again after reconnection. Remove subscriptions on sign-out. Ticket cancellation is an UPDATE. Clients do not use DELETE events.

## Errors and security

SDK errors expose `error.code` and `error.message`. REST errors use `{code,message,details,hint}`. Treat `PT401` as missing authentication (401), `PT403` as missing operator membership (403), `PT404` as missing queue or inaccessible ticket (404), and `PT409` as a closed queue or invalid ticket transition (409). Missing or malformed arguments can also produce native PostgREST errors such as `PGRST202` or PostgreSQL `22P02`. Invalid sessions may be rejected before the function runs. Show generic feedback for unexpected errors and refresh the visible state after conflicts. After an ambiguous join failure, read active tickets before retrying because a ticket may have reached a terminal state in the meantime.

RLS is enabled on all application tables. Direct client writes are revoked. The authenticated RPCs validate identity, ownership, and operator membership inside the database, with a fixed search path. Queue names and ticket counters are public, so keep personal information out of queue names. Ticket data stays scoped to owners and queue operators. Grant operator membership and manage queues only with trusted administrative access.
