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
  const [isOperator, setIsOperator] = useState(false);
  useEffect(() => {
    if (!userId) return setIsOperator(false);
    let alive = true;
    getApi()
      .listTickets()
      .then((ts) => alive && setIsOperator(ts.some((t) => t.user_id !== userId)))
      .catch(() => alive && setIsOperator(false));
    return () => {
      alive = false;
    };
  }, [userId]);
  return isOperator;
}
