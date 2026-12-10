"use client";

import { useEffect, useState } from "react";
import { getApi } from "@/lib/api";

/**
 * The contract has no "my role" endpoint: operator membership lives in
 * private.queue_operators, which clients cannot read. RLS does let operators
 * read other users' tickets of their queues, so seeing any foreign ticket is a
 * reliable positive signal. It only decides whether to *show* the agent
 * links; authorization is always enforced by the RPCs (PT403).
 */
export function useOperatorHint(userId: string | null | undefined) {
  const [hint, setHint] = useState<{ user: string; isOperator: boolean } | null>(null);
  useEffect(() => {
    if (!userId) return;
    let alive = true;
    getApi()
      .listTickets()
      .then((ts) => alive && setHint({ user: userId, isOperator: ts.some((t) => t.user_id !== userId) }))
      .catch(() => alive && setHint({ user: userId, isOperator: false }));
    return () => {
      alive = false;
    };
  }, [userId]);
  return !!userId && hint?.user === userId && hint.isOperator;
}
