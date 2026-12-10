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
 * SUBSCRIBED read the current rows and reconcile by id; read again after every
 * reconnection. Events update rows by id from payload.new.
 */
function useLiveRows<T extends { id: string }>({ enabled, fetch, subscribe, key }: LiveOptions<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [state, setState] = useState<ChannelState>("connecting");
  const fetchRef = useRef(fetch);
  const subRef = useRef(subscribe);
  useEffect(() => {
    fetchRef.current = fetch;
    subRef.current = subscribe;
  });

  const reload = useCallback(async () => {
    try {
      const data = await fetchRef.current();
      setRows(data);
      setError(null);
    } catch (e) {
      setError(toApiError(e));
    } finally {
      setLoadedKey(key);
    }
  }, [key]);

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    const load = () => alive && void reload();
    queueMicrotask(load);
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
        if (s === "live") load(); // after SUBSCRIBED and every reconnection
      },
    );
    const onVisible = () => document.visibilityState === "visible" && load();
    window.addEventListener("online", load);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      unsub();
      window.removeEventListener("online", load);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled, key, reload]);

  return {
    rows: enabled ? rows : [],
    setRows,
    loading: enabled && loadedKey !== key,
    error: enabled ? error : null,
    state,
    reload,
  };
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
