"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import type { Ticket } from "@/lib/api";

/**
 * Fires once when a ticket moves from waiting to serving (an operator called
 * it). Uses only the real status change from Realtime; nothing is simulated.
 */
export function useTurnAlert(ticket: Ticket | undefined, onTurn: (t: Ticket) => void, notify: (t: Ticket) => void) {
  const prev = useRef<Ticket["status"] | null>(null);
  useEffect(() => {
    if (!ticket) return;
    const was = prev.current;
    prev.current = ticket.status;
    if (was === "waiting" && ticket.status === "serving") {
      onTurn(ticket);
      try {
        navigator.vibrate?.([180, 80, 180]);
      } catch {
        /* unsupported */
      }
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.visibilityState !== "visible") {
        notify(ticket);
      }
    }
  }, [ticket, onTurn, notify]);
}

const permListeners = new Set<() => void>();
const readPerm = (): NotificationPermission | "unsupported" =>
  typeof Notification === "undefined" ? "unsupported" : Notification.permission;

export function useNotificationPermission() {
  const perm = useSyncExternalStore(
    (cb) => {
      permListeners.add(cb);
      return () => permListeners.delete(cb);
    },
    readPerm,
    () => "default" as const,
  );
  const request = useCallback(async () => {
    if (typeof Notification === "undefined") return;
    await Notification.requestPermission();
    permListeners.forEach((l) => l());
  }, []);
  return { perm, request };
}
