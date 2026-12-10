"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Info, Lock } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { getApi, toApiError, type ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthProvider";
import { isActive, useMyTickets, useQueues } from "@/lib/hooks/live";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { DigitalTicket } from "@/components/ticket/DigitalTicket";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ErrorNote, LiveIndicator, Skeleton } from "@/components/ui/bits";
import { useToast } from "@/components/ui/Toast";

export default function QueuePage() {
  const { id } = useParams<{ id: string }>();
  const { d, num } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const queuesQ = useQueues();
  const mine = useMyTickets(user?.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const queue = queuesQ.queues.find((x) => x.id === id);
  const active = mine.tickets.find((t) => t.queue_id === id && isActive(t));

  async function join() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const t = await getApi().joinQueue(id);
      toast(d.ticket.created(t.number));
      router.push(`/app/tickets/${t.id}`);
    } catch (e) {
      const err = toApiError(e);
      // Contract: after an ambiguous join failure, read active tickets before retrying.
      const fresh = await getApi().listTickets({ userId: user!.id }).catch(() => []);
      const existing = fresh.find((t) => t.queue_id === id && isActive(t));
      if (existing) {
        router.push(`/app/tickets/${existing.id}`);
        return;
      }
      setError(err);
      if (err.kind === "conflict") void queuesQ.reload();
      setBusy(false);
    }
  }

  return (
    <div className="wrap max-w-3xl">
      <Link href="/app" className="mt-6 inline-flex h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="flip-rtl size-4" />
        {d.common.back}
      </Link>

      {queuesQ.loading ? (
        <div className="mt-6 space-y-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-40" />
        </div>
      ) : !queue ? (
        <div className="mt-6">
          <ErrorNote error={queuesQ.error ?? toApiError({ code: "PT404", message: "" })} onRetry={queuesQ.reload} />
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold ${
                queue.is_open ? "bg-mint-soft text-forest" : "bg-surface-2 text-muted"
              }`}
            >
              {queue.is_open ? <span className="size-1.5 rounded-full bg-emerald" /> : <Lock className="size-3" />}
              {queue.is_open ? d.common.open : d.common.closed}
            </span>
            <LiveIndicator state={queuesQ.state} />
          </div>
          <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl" dir="auto">
            {queue.name}
          </h1>

          <div className="mt-8 grid gap-4 rounded-xl bg-surface p-6 ring-1 ring-line sm:grid-cols-2 sm:p-8">
            <div>
              <p className="text-sm font-semibold text-muted">{d.queue.lastIssued}</p>
              <div className="mt-1 h-16 overflow-hidden" dir="ltr">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={queue.last_ticket_number}
                    className="numeral text-6xl font-extrabold text-forest"
                    initial={{ y: "70%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-70%", opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {num(queue.last_ticket_number)}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
            <p className="flex gap-2.5 self-end text-sm text-muted">
              <Info className="mt-0.5 size-4 shrink-0" />
              {d.queue.how}
            </p>
          </div>

          <div className="mt-8">
            {error && (
              <div className="mb-4">
                <ErrorNote error={error} />
              </div>
            )}
            {active ? (
              <div className="space-y-5">
                <p className="font-semibold text-forest">{d.queue.already}</p>
                <div className="max-w-sm">
                  <DigitalTicket ticket={active} queue={queue} live={mine.state} size="compact" />
                </div>
                <ButtonLink href={`/app/tickets/${active.id}`} size="lg">
                  {d.home.openTicket}
                </ButtonLink>
              </div>
            ) : queue.is_open ? (
              <Button size="lg" className="w-full sm:w-auto" onClick={join} loading={busy} disabled={mine.loading}>
                {busy ? d.queue.joining : d.queue.join}
              </Button>
            ) : (
              <p className="flex gap-2.5 rounded-lg bg-surface-2 p-4 text-sm font-semibold text-ink-2">
                <Lock className="mt-0.5 size-4 shrink-0" />
                {d.queue.closedNote}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
