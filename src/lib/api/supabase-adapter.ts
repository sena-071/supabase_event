import type { RealtimeChannel, User } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/client";
import { ApiError, toApiError } from "./errors";
import type { AuthUser, ChannelState, GedamakApi, Queue, Ticket, TicketFilter } from "./types";

/** Real integration against API_CONTRACT.md v1. */

const toUser = (u: User | null | undefined): AuthUser | null =>
  u ? { id: u.id, email: u.email ?? null } : null;

/** RPCs return a single ticket object; accept a one-row array defensively. */
function oneTicket(data: unknown): Ticket | null {
  if (data == null) return null;
  if (Array.isArray(data)) return (data[0] as Ticket | undefined) ?? null;
  return data as Ticket;
}

function channelState(status: string): ChannelState {
  if (status === "SUBSCRIBED") return "live";
  if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") return "offline";
  return "connecting";
}

let channelSeq = 0;

export function createSupabaseApi(): GedamakApi {
  const sb = getSupabase();

  async function rpc(fn: string, args: Record<string, string>): Promise<unknown> {
    const { data, error } = await sb.rpc(fn, args);
    if (error) throw toApiError(error);
    return data;
  }

  function watch<T>(
    table: "queues" | "tickets",
    filter: string | undefined,
    onRow: (row: T) => void,
    onState: (s: ChannelState) => void,
  ) {
    const name = `gdk-${table}-${filter ?? "all"}-${++channelSeq}`;
    const base = { schema: "public", table, ...(filter ? { filter } : {}) };
    let ch: RealtimeChannel = sb.channel(name);
    for (const event of ["INSERT", "UPDATE"] as const) {
      ch = ch.on("postgres_changes", { event, ...base }, (payload) => onRow(payload.new as T));
    }
    onState("connecting");
    ch.subscribe((status) => onState(channelState(status)));
    return () => {
      void sb.removeChannel(ch);
    };
  }

  return {
    mode: "supabase",

    async getUser() {
      const { data } = await sb.auth.getSession();
      return toUser(data.session?.user);
    },

    onAuthChange(cb) {
      const { data } = sb.auth.onAuthStateChange((_event, session) => cb(toUser(session?.user)));
      return () => data.subscription.unsubscribe();
    },

    async signUp(email, password) {
      const { data, error } = await sb.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/app` },
      });
      if (error) throw toApiError(error);
      // Supabase returns a user with no identities when the email already exists.
      if (data.user && data.user.identities && data.user.identities.length === 0) {
        throw new ApiError("user_already_exists", "User already registered");
      }
      return { needsConfirmation: !data.session };
    },

    async signIn(email, password) {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw toApiError(error);
      const user = toUser(data.user);
      if (!user) throw new ApiError("PT401", "No session");
      return user;
    },

    async signOut() {
      // Contract: remove subscriptions on sign-out.
      await sb.removeAllChannels();
      const { error } = await sb.auth.signOut();
      if (error) throw toApiError(error);
    },

    async requestPasswordReset(email, redirectTo) {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo });
      if (error) throw toApiError(error);
    },

    async updatePassword(password) {
      const { error } = await sb.auth.updateUser({ password });
      if (error) throw toApiError(error);
    },

    async listQueues() {
      const { data, error } = await sb.from("queues").select("*").order("created_at", { ascending: true });
      if (error) throw toApiError(error);
      return (data ?? []) as Queue[];
    },

    async listTickets(filter: TicketFilter = {}) {
      let q = sb.from("tickets").select("*").order("number", { ascending: true });
      if (filter.queueId) q = q.eq("queue_id", filter.queueId);
      if (filter.userId) q = q.eq("user_id", filter.userId);
      const { data, error } = await q;
      if (error) throw toApiError(error);
      return (data ?? []) as Ticket[];
    },

    async joinQueue(queueId) {
      const t = oneTicket(await rpc("join_queue", { p_queue_id: queueId }));
      if (!t) throw new ApiError("unknown", "join_queue returned no ticket");
      return t;
    },

    async cancelTicket(ticketId) {
      const t = oneTicket(await rpc("cancel_ticket", { p_ticket_id: ticketId }));
      if (!t) throw new ApiError("unknown", "cancel_ticket returned no ticket");
      return t;
    },

    async serveNext(queueId) {
      return oneTicket(await rpc("serve_next", { p_queue_id: queueId }));
    },

    async completeTicket(ticketId) {
      const t = oneTicket(await rpc("complete_ticket", { p_ticket_id: ticketId }));
      if (!t) throw new ApiError("unknown", "complete_ticket returned no ticket");
      return t;
    },

    subscribeQueues(onRow, onState, queueId) {
      return watch<Queue>("queues", queueId ? `id=eq.${queueId}` : undefined, onRow, onState);
    },

    subscribeTickets(filter, onRow, onState) {
      const f = "userId" in filter ? `user_id=eq.${filter.userId}` : `queue_id=eq.${filter.queueId}`;
      return watch<Ticket>("tickets", f, onRow, onState);
    },
  };
}
