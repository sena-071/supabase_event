"use client";

import { motion } from "motion/react";
import { BarChart3, Info } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getApi, toApiError, type ApiError, type ChannelState, type Ticket } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useQueues } from "@/lib/hooks/live";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { PageHead } from "@/components/app/PageHead";
import { Empty, ErrorNote, LiveIndicator, Skeleton } from "@/components/ui/bits";

/**
 * Real figures only. The contract offers no admin role or statistics endpoint,
 * so every number here is aggregated in the browser from the ticket rows that
 * RLS lets this account read: the queues it operates.
 */
export default function AdminPage() {
  const { d, num } = useI18n();
  const { user } = useAuth();
  const { queues } = useQueues();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [live, setLive] = useState<ChannelState>("connecting");

  const load = useCallback(async () => {
    try {
      setTickets(await getApi().listTickets());
      setError(null);
    } catch (e) {
      setError(toApiError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  // Queues this account operates = queues where it can read someone else's ticket.
  const operated = useMemo(
    () => [...new Set(tickets.filter((t) => t.user_id !== user?.id).map((t) => t.queue_id))],
    [tickets, user?.id],
  );

  useEffect(() => {
    queueMicrotask(() => void load());
  }, [load]);

  useEffect(() => {
    if (operated.length === 0) return;
    const api = getApi();
    const offs = operated.map((qid) =>
      api.subscribeTickets(
        { queueId: qid },
        (row) => setTickets((xs) => (xs.some((x) => x.id === row.id) ? xs.map((x) => (x.id === row.id ? row : x)) : [...xs, row])),
        setLive,
      ),
    );
    return () => offs.forEach((o) => o());
  }, [operated.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps

  const stats = useMemo(() => {
    const scope = tickets.filter((t) => operated.includes(t.queue_id));
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const today = scope.filter((t) => new Date(t.created_at) >= start);
    const count = (s: Ticket["status"]) => today.filter((t) => t.status === s).length;
    const done = today.filter((t) => t.status === "completed");
    const avg = done.length
      ? Math.round(done.reduce((acc, t) => acc + (Date.parse(t.updated_at) - Date.parse(t.created_at)), 0) / done.length / 60000)
      : null;
    const hours = Array.from({ length: 24 }, () => 0);
    today.forEach((t) => hours[new Date(t.created_at).getHours()]++);
    const nowH = new Date().getHours();
    const firstH = Math.min(8, ...today.map((t) => new Date(t.created_at).getHours()));
    const lastH = Math.max(nowH, firstH + 7);
    const perQueue = operated.map((qid) => {
      const ts = today.filter((t) => t.queue_id === qid);
      return {
        id: qid,
        name: queues.find((q) => q.id === qid)?.name ?? "—",
        total: ts.length,
        waiting: ts.filter((t) => t.status === "waiting").length,
        completed: ts.filter((t) => t.status === "completed").length,
        cancelled: ts.filter((t) => t.status === "cancelled").length,
      };
    });
    return {
      total: today.length,
      waiting: count("waiting"),
      serving: count("serving"),
      completed: count("completed"),
      cancelled: count("cancelled"),
      avg,
      hourly: hours.slice(firstH, lastH + 1).map((v, i) => ({ h: firstH + i, v })),
      perQueue,
    };
  }, [tickets, operated, queues]);

  const max = Math.max(1, ...stats.hourly.map((x) => x.v));

  return (
    <div className="wrap">
      <PageHead title={d.admin.title} lead={d.admin.lead} aside={operated.length > 0 && <LiveIndicator state={live} />} />

      {error ? (
        <ErrorNote error={error} onRetry={load} />
      ) : loading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : operated.length === 0 ? (
        <Empty icon={<BarChart3 className="size-5" />} title={d.admin.noAccess} />
      ) : (
        <div className="space-y-6">
          <p className="flex gap-2 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0" />
            {d.admin.scope}
          </p>

          {/* Headline figure and status breakdown */}
          <section className="grid gap-5 lg:grid-cols-12" aria-label={d.admin.today}>
            <div className="on-dark rounded-xl bg-forest p-7 text-white lg:col-span-4">
              <p className="text-sm font-semibold text-white/65">
                {d.admin.total}, {d.admin.today.toLowerCase()}
              </p>
              <p className="numeral mt-3 text-[5.5rem] font-extrabold">{num(stats.total)}</p>
              <div className="mt-6 border-t border-white/15 pt-5">
                <p className="text-sm font-semibold text-white/65">{d.admin.avgTotal}</p>
                <p className="mt-1 text-2xl font-bold tnum">{stats.avg === null ? "—" : d.admin.minutes(stats.avg)}</p>
                <p className="mt-1 text-xs text-white/55">{d.admin.avgNote}</p>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-line ring-1 ring-line lg:col-span-8">
              {[
                { k: d.admin.waiting, v: stats.waiting, c: "bg-emerald" },
                { k: d.admin.serving, v: stats.serving, c: "bg-gold" },
                { k: d.admin.completed, v: stats.completed, c: "bg-forest" },
                { k: d.admin.cancelled, v: stats.cancelled, c: "bg-danger" },
              ].map((s) => (
                <div key={s.k} className="bg-surface p-6">
                  <dt className="flex items-center gap-2 text-sm font-semibold text-muted">
                    <span className={`size-2 rounded-full ${s.c}`} />
                    {s.k}
                  </dt>
                  <dd className="numeral mt-3 text-5xl font-extrabold">{num(s.v)}</dd>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <motion.div
                      className={`h-full rounded-full ${s.c}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${stats.total ? (s.v / stats.total) * 100 : 0}%` }}
                      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </div>
              ))}
            </dl>
          </section>

          {/* Hourly activity */}
          <section className="rounded-xl bg-surface p-6 ring-1 ring-line sm:p-8" aria-labelledby="hourly-h">
            <h2 id="hourly-h" className="font-bold">
              {d.admin.hourly}
            </h2>
            {stats.total === 0 ? (
              <p className="mt-6 text-sm text-muted">{d.admin.none}</p>
            ) : (
              <>
                <div className="mt-8 flex h-48 items-end gap-1.5 sm:gap-2.5" dir="ltr" aria-hidden="true">
                  {stats.hourly.map(({ h, v }) => (
                    <div key={h} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                      <span className="text-xs font-bold text-ink tnum opacity-0 transition-opacity group-hover:opacity-100">{v || ""}</span>
                      <motion.div
                        className={`w-full rounded-t-[4px] ${v ? "bg-emerald" : "bg-surface-2"}`}
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max((v / max) * 100, v ? 6 : 2)}%` }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                      />
                      <span className="text-[0.6875rem] text-muted tnum">{String(h).padStart(2, "0")}</span>
                    </div>
                  ))}
                </div>
                <table className="sr-only">
                  <caption>{d.admin.hourly}</caption>
                  <tbody>
                    {stats.hourly.map(({ h, v }) => (
                      <tr key={h}>
                        <th>{h}h</th>
                        <td>{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </section>

          {/* Per queue */}
          <section className="overflow-hidden rounded-xl bg-surface ring-1 ring-line" aria-labelledby="pq-h">
            <h2 id="pq-h" className="px-6 pt-6 font-bold sm:px-8">
              {d.admin.perQueue}
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[32rem] text-sm">
                <thead>
                  <tr className="border-y border-line text-start text-xs text-muted">
                    <th className="px-6 py-3 text-start font-semibold sm:px-8">{d.admin.colQueue}</th>
                    <th className="px-3 py-3 text-end font-semibold">{d.admin.total}</th>
                    <th className="px-3 py-3 text-end font-semibold">{d.admin.waiting}</th>
                    <th className="px-3 py-3 text-end font-semibold">{d.admin.completed}</th>
                    <th className="px-6 py-3 text-end font-semibold sm:px-8">{d.admin.cancelled}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stats.perQueue.map((r) => (
                    <tr key={r.id}>
                      <td className="px-6 py-4 font-semibold sm:px-8" dir="auto">
                        {r.name}
                      </td>
                      <td className="px-3 py-4 text-end font-bold tnum">{num(r.total)}</td>
                      <td className="px-3 py-4 text-end tnum">{num(r.waiting)}</td>
                      <td className="px-3 py-4 text-end tnum">{num(r.completed)}</td>
                      <td className="px-6 py-4 text-end tnum sm:px-8">{num(r.cancelled)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
