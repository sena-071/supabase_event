"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, CheckCheck, Lock, Megaphone, ShieldAlert, Users } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getApi, toApiError, type ApiError, type Ticket } from "@/lib/api";
import { useQueues, useQueueTickets } from "@/lib/hooks/live";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Button } from "@/components/ui/Button";
import { ErrorNote, LiveIndicator, Skeleton } from "@/components/ui/bits";
import { useToast } from "@/components/ui/Toast";

const pad = (n: number) => String(n).padStart(3, "0");
const ease = [0.16, 1, 0.3, 1] as const;

export default function OperatorConsole() {
  const { id } = useParams<{ id: string }>();
  const { d, num, time } = useI18n();
  const toast = useToast();
  const queuesQ = useQueues();
  const [forbidden, setForbidden] = useState(false);
  const tq = useQueueTickets(id);
  const [busy, setBusy] = useState<"next" | "complete" | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const queue = queuesQ.queues.find((q) => q.id === id);
  const serving = tq.tickets.find((t) => t.status === "serving");
  const waiting = tq.tickets.filter((t) => t.status === "waiting").sort((a, b) => a.number - b.number);
  const served = tq.tickets.filter((t) => t.status === "completed").length;
  const cancelled = tq.tickets.filter((t) => t.status === "cancelled").length;

  const apply = useCallback((t: Ticket) => tq.setRows((rows) => (rows.some((r) => r.id === t.id) ? rows.map((r) => (r.id === t.id ? t : r)) : [...rows, t])), [tq]);

  const fail = useCallback(
    (e: unknown) => {
      const err = toApiError(e);
      if (err.kind === "forbidden") setForbidden(true);
      else setError(err);
      void tq.reload();
    },
    [tq],
  );

  const callNext = useCallback(async () => {
    if (busy || serving) return;
    setBusy("next");
    setError(null);
    try {
      const t = await getApi().serveNext(id);
      if (t) {
        apply(t);
        toast(d.operator.called(t.number));
      } else toast(d.operator.noneWaiting);
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  }, [busy, serving, id, apply, toast, d, fail]);

  const complete = useCallback(async () => {
    if (busy || !serving) return;
    setBusy("complete");
    setError(null);
    try {
      const t = await getApi().completeTicket(serving.id);
      apply(t);
      toast(d.operator.completed(t.number));
    } catch (e) {
      fail(e);
    } finally {
      setBusy(null);
    }
  }, [busy, serving, apply, toast, d, fail]);

  // Counter shortcuts: N calls the next ticket, T completes the current one.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey || forbidden) return;
      if (e.key === "n" || e.key === "N") void callNext();
      if (e.key === "t" || e.key === "T") void complete();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [callNext, complete, forbidden]);

  return (
    <div className="wrap">
      <Link href="/operator" className="mt-6 inline-flex h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="flip-rtl size-4" />
        {d.operator.title}
      </Link>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-muted">{d.operator.console}</p>
          <h1 className="truncate text-2xl font-extrabold sm:text-3xl" dir="auto">
            {queue?.name ?? (queuesQ.loading ? "…" : "—")}
          </h1>
        </div>
        <LiveIndicator state={tq.state} />
      </div>

      {forbidden && (
        <div className="mt-6 flex gap-3 rounded-xl bg-warning-soft p-5 text-warning" role="alert">
          <ShieldAlert className="size-5 shrink-0" />
          <p className="font-semibold">{d.operator.forbidden}</p>
        </div>
      )}
      {error && (
        <div className="mt-6">
          <ErrorNote error={error} />
        </div>
      )}
      {queue && !queue.is_open && (
        <p className="mt-6 flex gap-2.5 rounded-lg bg-surface-2 p-4 text-sm font-semibold text-ink-2">
          <Lock className="mt-0.5 size-4 shrink-0" />
          {d.operator.closedNote}
        </p>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-12">
        {/* Counter panel */}
        <section
          className={`on-dark relative overflow-hidden rounded-xl p-6 text-white shadow-ticket transition-colors duration-500 sm:p-8 lg:col-span-7 ${
            serving ? "bg-forest ring-1 ring-gold/60" : "bg-forest-2"
          }`}
          aria-labelledby="now-h"
        >
          <p id="now-h" className="text-sm font-semibold text-white/65">
            {d.operator.nowServing}
          </p>
          <div className="mt-2 flex h-[8.5rem] items-end overflow-hidden sm:h-[10rem]" dir="ltr" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              {tq.loading ? (
                <Skeleton key="sk" className="h-24 w-56 bg-white/10" />
              ) : serving ? (
                <motion.p
                  key={serving.id}
                  className="numeral text-[8rem] font-extrabold text-gold sm:text-[10rem]"
                  initial={{ y: "80%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: "-80%", opacity: 0 }}
                  transition={{ duration: 0.5, ease }}
                >
                  {pad(serving.number)}
                </motion.p>
              ) : (
                <motion.p key="none" className="pb-4 text-2xl font-bold text-white/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {d.operator.nobody}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          {serving && (
            <p className="mt-1 text-sm text-white/65 tnum">
              {d.operator.since} {time(serving.updated_at)}
            </p>
          )}

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <Button
              size="lg"
              variant="light"
              onClick={callNext}
              loading={busy === "next"}
              disabled={forbidden || !!serving || busy !== null || tq.loading}
              icon={<Megaphone className="flip-rtl size-[18px]" />}
            >
              {d.operator.callNext}
              <kbd className="ms-1 hidden rounded bg-forest/10 px-1.5 text-[0.6875rem] font-bold sm:inline">N</kbd>
            </Button>
            <Button
              size="lg"
              onClick={complete}
              loading={busy === "complete"}
              disabled={forbidden || !serving || busy !== null}
              icon={<CheckCheck className="size-[18px]" />}
              className="!bg-gold !text-forest hover:!bg-[#d6b97c] disabled:!bg-white/10 disabled:!text-white/50"
            >
              {d.operator.complete}
              <kbd className="ms-1 hidden rounded bg-forest/10 px-1.5 text-[0.6875rem] font-bold sm:inline">T</kbd>
            </Button>
          </div>
          {serving && !forbidden && <p className="mt-3 text-xs text-white/60">{d.operator.oneAtATime}</p>}
        </section>

        {/* Stats + waiting list */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <dl className="grid grid-cols-4 overflow-hidden rounded-xl bg-surface ring-1 ring-line">
            {[
              { k: d.operator.waiting, v: waiting.length, hi: true },
              { k: d.operator.served, v: served },
              { k: d.operator.cancelled, v: cancelled },
              { k: d.operator.issued, v: queue?.last_ticket_number ?? 0 },
            ].map((s, i) => (
              <div key={s.k} className={`px-3 py-4 text-center ${i ? "border-s border-line" : ""}`}>
                <dt className="text-[0.6875rem] font-semibold text-muted">{s.k}</dt>
                <dd className={`numeral mt-1 text-3xl font-extrabold ${s.hi ? "text-emerald" : "text-ink"}`}>{num(s.v)}</dd>
              </div>
            ))}
          </dl>

          <section className="flex-1 rounded-xl bg-surface p-5 ring-1 ring-line" aria-labelledby="list-h">
            <h2 id="list-h" className="flex items-center gap-2 text-sm font-bold">
              <Users className="size-4 text-muted" />
              {d.operator.list}
            </h2>
            {tq.loading ? (
              <div className="mt-4 space-y-2">
                <Skeleton className="h-11" />
                <Skeleton className="h-11" />
              </div>
            ) : waiting.length === 0 ? (
              <p className="mt-6 text-sm text-muted">{d.operator.listEmpty}</p>
            ) : (
              <ol className="mt-4 space-y-1.5">
                <AnimatePresence initial={false}>
                  {waiting.map((t, i) => (
                    <motion.li
                      key={t.id}
                      layout
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      transition={{ duration: 0.3, ease }}
                      className={`flex h-11 items-center justify-between rounded-md px-3 ${i === 0 ? "bg-mint-soft" : "bg-canvas"}`}
                    >
                      <span className="numeral text-xl font-extrabold text-forest" dir="ltr">
                        {pad(t.number)}
                      </span>
                      <span className="text-xs text-muted tnum">{time(t.created_at)}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ol>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
