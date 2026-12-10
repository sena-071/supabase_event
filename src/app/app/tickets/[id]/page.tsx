"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Bell, BellRing, Info } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useState } from "react";
import { getApi, toApiError, type ApiError, type Ticket } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useMyTickets, useQueues } from "@/lib/hooks/live";
import { useNotificationPermission, useTurnAlert } from "@/lib/hooks/useTurnAlert";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { DigitalTicket } from "@/components/ticket/DigitalTicket";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Empty, ErrorNote, Skeleton } from "@/components/ui/bits";
import { useToast } from "@/components/ui/Toast";

export default function TicketPage() {
  const { id } = useParams<{ id: string }>();
  const { d } = useI18n();
  const { user } = useAuth();
  const toast = useToast();
  const reduce = useReducedMotion();
  const mine = useMyTickets(user?.id);
  const queuesQ = useQueues();
  const { perm, request } = useNotificationPermission();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [celebrate, setCelebrate] = useState(0);

  const ticket = mine.tickets.find((t) => t.id === id);
  const queue = ticket ? queuesQ.queues.find((q) => q.id === ticket.queue_id) : undefined;

  const onTurn = useCallback(
    (t: Ticket) => {
      toast(d.ticket.turnToast(t.number), "turn");
      setCelebrate((c) => c + 1);
    },
    [toast, d],
  );
  const notify = useCallback(
    (t: Ticket) => {
      new Notification(d.ticket.notifyTitle, { body: d.ticket.notifyBody(t.number), tag: t.id });
    },
    [d],
  );
  useTurnAlert(ticket, onTurn, notify);

  async function cancel() {
    if (!ticket || busy) return;
    setBusy(true);
    setError(null);
    try {
      const t = await getApi().cancelTicket(ticket.id);
      mine.setRows((rows) => rows.map((r) => (r.id === t.id ? t : r)));
      toast(d.ticket.cancelled);
      setConfirm(false);
    } catch (e) {
      const err = toApiError(e);
      setError(err);
      setConfirm(false);
      void mine.reload(); // refresh visible state after conflicts
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap max-w-xl">
      <Link href="/app" className="mt-6 inline-flex h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="flip-rtl size-4" />
        {d.common.back}
      </Link>

      <div className="mt-4">
        {mine.loading ? (
          <Skeleton className="mx-auto h-[30rem] max-w-[25rem] rounded-xl" />
        ) : !ticket ? (
          mine.error ? (
            <ErrorNote error={mine.error} onRetry={mine.reload} />
          ) : (
            <Empty icon={<Info className="size-5" />} title={d.ticket.notFound}>
              <ButtonLink href="/app">{d.ticket.newTicket}</ButtonLink>
            </Empty>
          )
        ) : (
          <>
            <div className="relative">
              <DigitalTicket ticket={ticket} queue={queue} live={mine.state} />
              <Burst key={celebrate} active={celebrate > 0 && !reduce} />
            </div>

            <div className="mx-auto mt-8 max-w-[25rem] space-y-3">
              {error && <ErrorNote error={error} />}

              {ticket.status === "waiting" && (
                <>
                  <p className="flex gap-2.5 text-sm text-muted">
                    <Info className="mt-0.5 size-4 shrink-0" />
                    {d.ticket.positionNote}
                  </p>
                  {perm !== "unsupported" && perm !== "denied" && (
                    <Button
                      variant="secondary"
                      className="w-full"
                      onClick={request}
                      disabled={perm === "granted"}
                      icon={perm === "granted" ? <BellRing className="size-4 text-emerald" /> : <Bell className="size-4" />}
                    >
                      {perm === "granted" ? d.ticket.notifyOn : d.ticket.notify}
                    </Button>
                  )}
                  <Button variant="ghost" className="w-full text-danger hover:bg-danger-soft hover:text-danger" onClick={() => setConfirm(true)}>
                    {d.ticket.cancel}
                  </Button>
                </>
              )}

              {(ticket.status === "completed" || ticket.status === "cancelled") && (
                <ButtonLink href={queue ? `/app/queues/${queue.id}` : "/app"} size="lg" className="w-full">
                  {d.ticket.newTicket}
                </ButtonLink>
              )}
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirm}
        title={d.ticket.cancelTitle}
        body={d.ticket.cancelBody}
        confirmLabel={d.ticket.cancel}
        cancelLabel={d.common.keep}
        loading={busy}
        onConfirm={cancel}
        onClose={() => !busy && setConfirm(false)}
      />
    </div>
  );
}

/** A short gold burst when the operator calls this ticket. */
function Burst({ active }: { active: boolean }) {
  return (
    <AnimatePresence>
      {active && (
        <div className="pointer-events-none absolute left-1/2 top-[38%] z-10" aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const r = 140 + (i % 3) * 30;
            return (
              <motion.span
                key={i}
                className={`absolute size-2 rounded-full ${i % 2 ? "bg-gold" : "bg-mint"}`}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, opacity: 0, scale: 0.4 }}
                transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              />
            );
          })}
        </div>
      )}
    </AnimatePresence>
  );
}
