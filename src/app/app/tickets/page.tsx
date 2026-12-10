"use client";

import { ChevronRight, Ticket as TicketIcon } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth/AuthProvider";
import { isActive, useMyTickets, useQueues } from "@/lib/hooks/live";
import { useI18n } from "@/lib/i18n/I18nProvider";
import type { Queue, Ticket } from "@/lib/api";
import { PageHead } from "@/components/app/PageHead";
import { ButtonLink } from "@/components/ui/Button";
import { Empty, ErrorNote, LiveIndicator, Skeleton, StatusBadge } from "@/components/ui/bits";

export default function HistoryPage() {
  const { d } = useI18n();
  const { user } = useAuth();
  const mine = useMyTickets(user?.id);
  const { queues } = useQueues();
  const byId = new Map(queues.map((q) => [q.id, q]));
  const sorted = [...mine.tickets].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const current = sorted.filter(isActive);
  const past = sorted.filter((t) => !isActive(t));

  return (
    <div className="wrap max-w-3xl">
      <PageHead title={d.history.title} lead={d.history.lead} aside={<LiveIndicator state={mine.state} />} />
      {mine.error ? (
        <ErrorNote error={mine.error} onRetry={mine.reload} />
      ) : mine.loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[4.5rem]" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <Empty icon={<TicketIcon className="size-5" />} title={d.history.empty}>
          <ButtonLink href="/app">{d.nav.getTicket}</ButtonLink>
        </Empty>
      ) : (
        <div className="space-y-10">
          {current.length > 0 && <Group title={d.history.current} items={current} byId={byId} />}
          {past.length > 0 && <Group title={d.history.past} items={past} byId={byId} />}
        </div>
      )}
    </div>
  );
}

function Group({ title, items, byId }: { title: string; items: Ticket[]; byId: Map<string, Queue> }) {
  const { dateTime } = useI18n();
  return (
    <section>
      <h2 className="mb-3 text-sm font-bold text-muted">{title}</h2>
      <ul className="divide-y divide-line overflow-hidden rounded-xl bg-surface ring-1 ring-line">
        {items.map((t) => (
          <li key={t.id}>
            <Link href={`/app/tickets/${t.id}`} className="group flex min-h-[4.5rem] items-center gap-4 px-4 py-3 hover:bg-canvas sm:px-5">
              <span className="numeral w-16 shrink-0 text-3xl font-extrabold text-forest" dir="ltr">
                {String(t.number).padStart(3, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold" dir="auto">
                  {byId.get(t.queue_id)?.name ?? "—"}
                </span>
                <span className="block text-sm text-muted tnum">{dateTime(t.created_at)}</span>
              </span>
              <StatusBadge status={t.status} />
              <ChevronRight className="flip-rtl hidden size-5 text-muted sm:block" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
