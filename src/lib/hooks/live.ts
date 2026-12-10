"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getApi, toApiError, type ApiError, type ChannelState, type Queue, type Ticket, type Unsubscribe } from "@/lib/api";

interface LiveOptions<T> {
  enabled: boolean;
  fetch: () => Promise<T[]>;
  subscribe: (onRow: (row: T) => void, onState: (s: ChannelState) => void) => Unsubscribe;
  key: string;
}

/**
 * Contract pattern (Realtime section): subscribe, and once the channel reports
 * SUBSCRIBED read the current rows and reconcile by id; refresh again after a
 * reconnection. Events update rows by id from payload.new.
 */
function useLiveRows<T extends { id: string }>({ enabled, fetch, subscribe, key }: LiveOptions<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<ApiError | null>(null);
  const [state, setState] = useState<ChannelState>("connecting");
  const fetchRef = useRef(fetch);
  fetchRef.current = fetch;
  const subRef = useRef(subscribe);
  subRef.current = subscribe;

  const reload = useCallback(async () => {
    try {
      const data = await fetchRef.current();
      setRows(data);
      setError(null);
    } catch (e) {
      setError(toApiError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    void reload();
    const unsub = subRef.current(
      (row) =>
        setRows((prev) => {
          const i = prev.findIndex((r) => r.id === row.id);
          if (i === -1) return [...prev, row];
          const next = prev.slice();
          next[i] = { ...prev[i], ...row };
          return next;
        }),
      (s) => {
        setState(s);
        // Read after SUBSCRIBED (first join and every reconnection) and reconcile.
        if (s === "live") void reload();
      },
    );
    const onOnline = () => void reload();
    window.addEventListener("online", onOnline);
    const onVisible = () => document.visibilityState === "visible" && void reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      unsub();
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled, key, reload]);

  return { rows, setRows, loading, error, state, reload };
}

export function useQueues() {
  const r = useLiveRows<Queue>({
    enabled: true,
    key: "queues",
    fetch: () => getApi().listQueues(),
    subscribe: (onRow, onState) => getApi().subscribeQueues(onRow, onState),
  });
  return { ...r, queues: r.rows };
}

/** The signed-in user's own tickets (filtered by user_id, as the contract allows). */
export function useMyTickets(userId: string | null | undefined) {
  const r = useLiveRows<Ticket>({
    enabled: !!userId,
    key: `mine-${userId}`,
    fetch: () => getApi().listTickets({ userId: userId! }),
    subscribe: (onRow, onState) => getApi().subscribeTickets({ userId: userId! }, onRow, onState),
  });
  return { ...r, tickets: r.rows };
}

/** All tickets of one queue — visible to its assigned operators only (RLS). */
export function useQueueTickets(queueId: string | null | undefined, enabled = true) {
  const r = useLiveRows<Ticket>({
    enabled: enabled && !!queueId,
    key: `queue-${queueId}`,
    fetch: () => getApi().listTickets({ queueId: queueId! }),
    subscribe: (onRow, onState) => getApi().subscribeTickets({ queueId: queueId! }, onRow, onState),
  });
  return { ...r, tickets: r.rows };
}

export const isActive = (t: Ticket) => t.status === "waiting" || t.status === "serving";
