"use client";

import { ChevronRight, Lock, MonitorSmartphone } from "lucide-react";
import Link from "next/link";
import { useQueues } from "@/lib/hooks/live";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { PageHead } from "@/components/app/PageHead";
import { Empty, ErrorNote, LiveIndicator, Skeleton } from "@/components/ui/bits";

export default function OperatorHome() {
  const { d } = useI18n();
  const q = useQueues();
  return (
    <div className="wrap max-w-3xl">
      <PageHead title={d.operator.title} lead={d.operator.lead} aside={<LiveIndicator state={q.state} />} />
      {q.error ? (
        <ErrorNote error={q.error} onRetry={q.reload} />
      ) : q.loading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[4.5rem]" />
          ))}
        </div>
      ) : q.queues.length === 0 ? (
        <Empty icon={<MonitorSmartphone className="size-5" />} title={d.home.noQueues} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl bg-surface ring-1 ring-line">
          {q.queues.map((x) => (
            <li key={x.id}>
              <Link href={`/operator/${x.id}`} className="group flex min-h-[4.5rem] items-center gap-4 px-5 py-3 hover:bg-canvas">
                <span className={`grid size-10 shrink-0 place-items-center rounded-md ${x.is_open ? "bg-forest text-mint" : "bg-surface-2 text-muted"}`}>
                  {x.is_open ? <MonitorSmartphone className="size-5" /> : <Lock className="size-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold" dir="auto">
                    {x.name}
                  </span>
                  <span className="text-sm text-muted">{x.is_open ? d.common.open : d.common.closed}</span>
                </span>
                <span className="hidden text-sm font-semibold text-emerald sm:inline">{d.operator.pick}</span>
                <ChevronRight className="flip-rtl size-5 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
