"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Search, Ticket as TicketIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { isActive, useMyTickets, useQueues } from "@/lib/hooks/live";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { PageHead } from "@/components/app/PageHead";
import { DigitalTicket } from "@/components/ticket/DigitalTicket";
import { Empty, ErrorNote, LiveIndicator, Skeleton } from "@/components/ui/bits";

export default function CustomerHome() {
  const { d, num } = useI18n();
  const { user } = useAuth();
  const queuesQ = useQueues();
  const mine = useMyTickets(user?.id);
  const [q, setQ] = useState("");
  const [openOnly, setOpenOnly] = useState(false);

  const active = mine.tickets.filter(isActive).sort((a, b) => b.created_at.localeCompare(a.created_at));
  const activeByQueue = new Map(active.map((t) => [t.queue_id, t]));
  const queueById = new Map(queuesQ.queues.map((x) => [x.id, x]));

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return queuesQ.queues
      .filter((x) => (!openOnly || x.is_open) && (!needle || x.name.toLowerCase().includes(needle)))
      .sort((a, b) => Number(b.is_open) - Number(a.is_open));
  }, [queuesQ.queues, q, openOnly]);

  const name = user?.email?.split("@")[0];

  return (
    <div className="wrap">
      <PageHead title={`${d.home.hello}${name ? `, ${name}` : ""}`} lead={d.home.lead} />

      {/* Active tickets come first. */}
      {(mine.loading || active.length > 0) && (
        <section aria-labelledby="active-h" className="mb-12">
          <h2 id="active-h" className="mb-4 text-sm font-bold text-muted">
            {active.length > 1 ? d.home.activeMany : d.home.active}
          </h2>
          {mine.loading ? (
            <Skeleton className="h-56 max-w-[25rem]" />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {active.map((t) => (
                <Link key={t.id} href={`/app/tickets/${t.id}`} className="block rounded-xl transition-transform duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5" aria-label={`${d.home.openTicket} ${t.number}`}>
                  <DigitalTicket ticket={t} queue={queueById.get(t.queue_id)} live={mine.state} size="compact" />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section aria-labelledby="find-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="find-h" className="text-xl font-bold">
            {d.home.findTitle}
          </h2>
          <LiveIndicator state={queuesQ.state} />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">{d.home.search}</span>
            <Search className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={d.home.search}
              className="h-12 w-full rounded-md bg-surface ps-11 pe-4 text-base ring-1 ring-inset ring-line-strong outline-none placeholder:text-muted/80 focus:ring-2 focus:ring-emerald"
            />
          </label>
          <button
            role="switch"
            aria-checked={openOnly}
            onClick={() => setOpenOnly((v) => !v)}
            className={`inline-flex h-12 items-center gap-3 rounded-md px-4 text-sm font-semibold ring-1 ring-inset transition-colors ${
              openOnly ? "bg-mint-soft text-forest ring-emerald/40" : "bg-surface text-ink-2 ring-line-strong"
            }`}
          >
            <span className={`relative h-5 w-9 rounded-full transition-colors ${openOnly ? "bg-emerald" : "bg-line-strong"}`}>
              <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-[inset-inline-start] duration-200 ${openOnly ? "start-[18px]" : "start-0.5"}`} />
            </span>
            {d.home.openOnly}
          </button>
        </div>

        <div className="mt-5">
          {queuesQ.error ? (
            <ErrorNote error={queuesQ.error} onRetry={queuesQ.reload} />
          ) : queuesQ.loading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-[4.5rem]" />
              ))}
            </div>
          ) : list.length === 0 ? (
            <Empty icon={<Search className="size-5" />} title={queuesQ.queues.length ? d.home.empty : d.home.noQueues} />
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-xl bg-surface ring-1 ring-line">
              <AnimatePresence initial={false}>
                {list.map((x) => {
                  const mineHere = activeByQueue.get(x.id);
                  return (
                    <motion.li key={x.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Link
                        href={mineHere ? `/app/tickets/${mineHere.id}` : `/app/queues/${x.id}`}
                        className="group flex min-h-[4.5rem] items-center gap-4 px-4 py-3 transition-colors hover:bg-canvas sm:px-5"
                      >
                        <span className={`size-2.5 shrink-0 rounded-full ${x.is_open ? "bg-emerald" : "bg-line-strong"}`} aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold" dir="auto">
                            {x.name}
                          </span>
                          <span className="mt-0.5 flex gap-3 text-sm text-muted">
                            <span className={x.is_open ? "font-semibold text-emerald" : ""}>{x.is_open ? d.common.open : d.common.closed}</span>
                            <span className="tnum">{d.home.issued(x.last_ticket_number)}</span>
                          </span>
                        </span>
                        {mineHere ? (
                          <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-forest px-3 text-xs font-bold text-white">
                            <TicketIcon className="size-3.5" />
                            <span className="numeral text-sm" dir="ltr">
                              {num(mineHere.number)}
                            </span>
                          </span>
                        ) : (
                          <ChevronRight className="flip-rtl size-5 text-muted transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                        )}
                      </Link>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
