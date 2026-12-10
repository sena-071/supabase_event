/**
 * Data model — mirrors API_CONTRACT.md v1 (origin/codex-backend) exactly.
 * Do not add columns or tables here that the contract does not define.
 */

export type TicketStatus = "waiting" | "serving" | "completed" | "cancelled";

export const ACTIVE_STATUSES: readonly TicketStatus[] = ["waiting", "serving"];
export const TERMINAL_STATUSES: readonly TicketStatus[] = ["completed", "cancelled"];

/** public.queues */
export interface Queue {
  id: string;
  name: string;
  is_open: boolean;
  last_ticket_number: number;
  created_at: string;
}

/** public.tickets */
export interface Ticket {
  id: string;
  queue_id: string;
  user_id: string;
  number: number;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string | null;
}

/** Realtime channel health, shown as the live indicator. */
export type ChannelState = "connecting" | "live" | "offline";

export interface SignUpResult {
  /** True when email confirmation is enabled and no session exists yet. */
  needsConfirmation: boolean;
}

export type Unsubscribe = () => void;

export interface TicketFilter {
  queueId?: string;
  userId?: string;
}

/**
 * One interface, two implementations: the Supabase adapter (real) and the
 * mock adapter (local demo). The mode is fixed at build time; a failed real
 * request never falls back to mock data.
 */
export interface GedamakApi {
  readonly mode: "supabase" | "mock";

  getUser(): Promise<AuthUser | null>;
  onAuthChange(cb: (user: AuthUser | null) => void): Unsubscribe;
  signUp(email: string, password: string): Promise<SignUpResult>;
  signIn(email: string, password: string): Promise<AuthUser>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string, redirectTo: string): Promise<void>;
  updatePassword(password: string): Promise<void>;

  /** GET /rest/v1/queues */
  listQueues(): Promise<Queue[]>;
  /** GET /rest/v1/tickets — RLS returns only the caller's own tickets or the queues they operate. */
  listTickets(filter?: TicketFilter): Promise<Ticket[]>;
  /** POST /rest/v1/rpc/join_queue */
  joinQueue(queueId: string): Promise<Ticket>;
  /** POST /rest/v1/rpc/cancel_ticket */
  cancelTicket(ticketId: string): Promise<Ticket>;
  /** POST /rest/v1/rpc/serve_next — null when nobody is waiting. */
  serveNext(queueId: string): Promise<Ticket | null>;
  /** POST /rest/v1/rpc/complete_ticket */
  completeTicket(ticketId: string): Promise<Ticket>;

  /** Realtime: public.queues INSERT/UPDATE. */
  subscribeQueues(
    onRow: (row: Queue) => void,
    onState: (s: ChannelState) => void,
    queueId?: string,
  ): Unsubscribe;
  /** Realtime: public.tickets INSERT/UPDATE filtered by user_id or queue_id. */
  subscribeTickets(
    filter: { userId: string } | { queueId: string },
    onRow: (row: Ticket) => void,
    onState: (s: ChannelState) => void,
  ): Unsubscribe;
}
