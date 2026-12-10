"use client";

import { useEffect, useRef, useState } from "react";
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

export function useNotificationPermission() {
  const [perm, setPerm] = useState<NotificationPermission | "unsupported">("default");
  useEffect(() => {
    setPerm(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  }, []);
  const request = async () => {
    if (typeof Notification === "undefined") return;
    setPerm(await Notification.requestPermission());
  };
  return { perm, request };
}
