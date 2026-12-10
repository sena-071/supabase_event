/**
 * DEMO MODE ONLY — local, in-browser stand-in for the Supabase backend.
 *
 * It implements the exact rules of API_CONTRACT.md v1 (same tables, same RPC
 * semantics, same PT4xx error codes) so the UI behaves identically once the
 * real backend is connected. Data lives in this browser's localStorage and is
 * synced between tabs with BroadcastChannel, which lets a customer tab and an
 * operator tab demonstrate realtime updates side by side.
 *
 * Nothing here is used when Supabase is configured.
 */
import { ApiError } from "./errors";
import type { AuthUser, ChannelState, GedamakApi, Queue, Ticket, TicketFilter } from "./types";

const DB_KEY = "gedamak.mock.db.v1";
const SESSION_KEY = "gedamak.mock.session"; // sessionStorage: one identity per tab
const CHANNEL = "gedamak-mock";

export const DEMO_ACCOUNTS = {
  customer: { email: "client@gedamak.demo", password: "demo1234" },
  operator: { email: "agent@gedamak.demo", password: "demo1234" },
} as const;

interface MockUser {
  id: string;
  email: string;
  password: string;
}
interface MockDb {
  users: MockUser[];
  queues: Queue[];
  tickets: Ticket[];
  operators: { queue_id: string; user_id: string }[];
}

type Change = { table: "queues"; row: Queue } | { table: "tickets"; row: Ticket };

const uuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => ((Math.random() * 16) | 0).toString(16));

const now = () => new Date().toISOString();
const wait = (ms = 220) => new Promise((r) => setTimeout(r, ms));

function seed(): MockDb {
  const t0 = Date.now();
  const iso = (minAgo: number) => new Date(t0 - minAgo * 60_000).toISOString();
  const customer: MockUser = { id: uuid(), ...DEMO_ACCOUNTS.customer };
  const operator: MockUser = { id: uuid(), ...DEMO_ACCOUNTS.operator };
  const others: MockUser[] = Array.from({ length: 4 }, (_, i) => ({
    id: uuid(),
    email: `visiteur${i + 1}@gedamak.demo`,
    password: crypto.randomUUID(),
  }));
  const names = [
    "État civil — Guichet 1 · الحالة المدنية",
    "Consultations générales · الاستشارات العامة",
    "Service clientèle · خدمة الزبائن",
    "Inscriptions · التسجيلات",
  ];
  const queues: Queue[] = names.map((name, i) => ({
    id: uuid(),
    name,
    is_open: i !== 3,
    last_ticket_number: 0,
    created_at: iso(600 - i),
  }));
  const tickets: Ticket[] = [];
  const add = (q: Queue, user: MockUser, status: Ticket["status"], minAgo: number) => {
    q.last_ticket_number += 1;
    tickets.push({
      id: uuid(),
      queue_id: q.id,
      user_id: user.id,
      number: q.last_ticket_number,
      status,
      created_at: iso(minAgo),
      updated_at: iso(Math.max(0, minAgo - 6)),
    });
  };
  // A queue already in motion, so the operator console has people to serve.
  add(queues[0], others[0], "completed", 52);
  add(queues[0], others[1], "serving", 38);
  add(queues[0], others[2], "waiting", 24);
  add(queues[0], others[3], "waiting", 11);
  add(queues[1], others[0], "waiting", 15);
  return {
    users: [customer, operator, ...others],
    queues,
    tickets,
    operators: queues.map((q) => ({ queue_id: q.id, user_id: operator.id })),
  };
}

export function createMockApi(): GedamakApi {
  const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL) : null;
  const changeListeners = new Set<(c: Change) => void>();
  const authListeners = new Set<(u: AuthUser | null) => void>();

  const load = (): MockDb => {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as MockDb;
      } catch {
        /* fall through to reseed */
      }
    }
    const db = seed();
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return db;
  };
  const save = (db: MockDb) => localStorage.setItem(DB_KEY, JSON.stringify(db));

  const emit = (c: Change) => {
    changeListeners.forEach((l) => l(c));
    channel?.postMessage(c);
  };
  channel?.addEventListener("message", (e: MessageEvent<Change>) => {
    changeListeners.forEach((l) => l(e.data));
  });

  const sessionUserId = () => sessionStorage.getItem(SESSION_KEY);
  const currentUser = (db = load()): MockUser | null => {
    const id = sessionUserId();
    return id ? (db.users.find((u) => u.id === id) ?? null) : null;
  };
  const requireUser = (db: MockDb) => {
    const u = currentUser(db);
    if (!u) throw new ApiError("PT401", "Authentication required");
    return u;
  };
  const isOperator = (db: MockDb, userId: string, queueId: string) =>
    db.operators.some((o) => o.user_id === userId && o.queue_id === queueId);
  const canSee = (db: MockDb, userId: string | null, t: Ticket) =>
    !!userId && (t.user_id === userId || isOperator(db, userId, t.queue_id));
  const pub = (u: MockUser): AuthUser => ({ id: u.id, email: u.email });
  const notifyAuth = () => {
    const u = currentUser();
    authListeners.forEach((l) => l(u ? pub(u) : null));
  };

  function liveChannel<T>(
    match: (c: Change) => T | null,
    onRow: (row: T) => void,
    onState: (s: ChannelState) => void,
  ) {
    onState("connecting");
    const l = (c: Change) => {
      const row = match(c);
      if (row) onRow(row);
    };
    changeListeners.add(l);
    const t = setTimeout(() => onState("live"), 120);
    return () => {
      clearTimeout(t);
      changeListeners.delete(l);
    };
  }

  return {
    mode: "mock",

    async getUser() {
      const u = currentUser();
      return u ? pub(u) : null;
    },

    onAuthChange(cb) {
      authListeners.add(cb);
      return () => authListeners.delete(cb);
    },

    async signUp(email, password) {
      await wait();
      const db = load();
      const e = email.trim().toLowerCase();
      if (db.users.some((u) => u.email === e)) throw new ApiError("user_already_exists", "User already registered");
      if (password.length < 6) throw new ApiError("weak_password", "Password should be at least 6 characters");
      const u: MockUser = { id: uuid(), email: e, password };
      db.users.push(u); // Public sign-up: customer only. Operators are assigned by an administrator.
      save(db);
      sessionStorage.setItem(SESSION_KEY, u.id);
      notifyAuth();
      return { needsConfirmation: false };
    },

    async signIn(email, password) {
      await wait();
      const db = load();
      const u = db.users.find((x) => x.email === email.trim().toLowerCase() && x.password === password);
      if (!u) throw new ApiError("invalid_credentials", "Invalid login credentials");
      sessionStorage.setItem(SESSION_KEY, u.id);
      notifyAuth();
      return pub(u);
    },

    async signOut() {
      sessionStorage.removeItem(SESSION_KEY);
      notifyAuth();
    },

    async requestPasswordReset() {
      await wait();
    },

    async updatePassword(password) {
      await wait();
      const db = load();
      const u = requireUser(db);
      u.password = password;
      save(db);
    },

    async listQueues() {
      await wait(160);
      return [...load().queues].sort((a, b) => a.created_at.localeCompare(b.created_at));
    },

    async listTickets(filter: TicketFilter = {}) {
      await wait(160);
      const db = load();
      const uid = sessionUserId();
      return db.tickets
        .filter((t) => canSee(db, uid, t))
        .filter((t) => !filter.queueId || t.queue_id === filter.queueId)
        .filter((t) => !filter.userId || t.user_id === filter.userId)
        .sort((a, b) => a.number - b.number);
    },

    async joinQueue(queueId) {
      await wait();
      const db = load();
      const u = requireUser(db);
      const q = db.queues.find((x) => x.id === queueId);
      if (!q) throw new ApiError("PT404", "Queue not found");
      const active = db.tickets.find(
        (t) => t.queue_id === queueId && t.user_id === u.id && (t.status === "waiting" || t.status === "serving"),
      );
      if (active) return active; // Repeating join returns the active ticket, even after the queue closes.
      if (!q.is_open) throw new ApiError("PT409", "Queue is closed");
      q.last_ticket_number += 1;
      const t: Ticket = {
        id: uuid(),
        queue_id: q.id,
        user_id: u.id,
        number: q.last_ticket_number,
        status: "waiting",
        created_at: now(),
        updated_at: now(),
      };
      db.tickets.push(t);
      save(db);
      emit({ table: "queues", row: q });
      emit({ table: "tickets", row: t });
      return t;
    },

    async cancelTicket(ticketId) {
      await wait();
      const db = load();
      const u = requireUser(db);
      const t = db.tickets.find((x) => x.id === ticketId && x.user_id === u.id);
      if (!t) throw new ApiError("PT404", "Ticket not found");
      if (t.status === "cancelled") return t;
      if (t.status !== "waiting") throw new ApiError("PT409", "Invalid ticket transition");
      t.status = "cancelled";
      t.updated_at = now();
      save(db);
      emit({ table: "tickets", row: t });
      return t;
    },

    async serveNext(queueId) {
      await wait();
      const db = load();
      const u = requireUser(db);
      if (!db.queues.some((q) => q.id === queueId)) throw new ApiError("PT404", "Queue not found");
      if (!isOperator(db, u.id, queueId)) throw new ApiError("PT403", "Operator membership required");
      const serving = db.tickets.find((t) => t.queue_id === queueId && t.status === "serving");
      if (serving) return serving;
      const next = db.tickets
        .filter((t) => t.queue_id === queueId && t.status === "waiting")
        .sort((a, b) => a.number - b.number)[0];
      if (!next) return null;
      next.status = "serving";
      next.updated_at = now();
      save(db);
      emit({ table: "tickets", row: next });
      return next;
    },

    async completeTicket(ticketId) {
      await wait();
      const db = load();
      const u = requireUser(db);
      const t = db.tickets.find((x) => x.id === ticketId);
      if (!t) throw new ApiError("PT404", "Ticket not found");
      if (!isOperator(db, u.id, t.queue_id)) throw new ApiError("PT403", "Operator membership required");
      if (t.status === "completed") return t;
      if (t.status !== "serving") throw new ApiError("PT409", "Invalid ticket transition");
      t.status = "completed";
      t.updated_at = now();
      save(db);
      emit({ table: "tickets", row: t });
      return t;
    },

    subscribeQueues(onRow, onState, queueId) {
      return liveChannel<Queue>(
        (c) => (c.table === "queues" && (!queueId || c.row.id === queueId) ? c.row : null),
        onRow,
        onState,
      );
    },

    subscribeTickets(filter, onRow, onState) {
      return liveChannel<Ticket>(
        (c) => {
          if (c.table !== "tickets") return null;
          const db = load();
          if (!canSee(db, sessionUserId(), c.row)) return null; // same RLS scope as reads
          if ("userId" in filter) return c.row.user_id === filter.userId ? c.row : null;
          return c.row.queue_id === filter.queueId ? c.row : null;
        },
        onRow,
        onState,
      );
    },
  };
}

/** Demo-only: wipe local demo data and start again. */
export function resetMockData() {
  localStorage.removeItem(DB_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
