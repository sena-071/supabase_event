"use client";

import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";
import type { ApiError, ChannelState, TicketStatus } from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Button } from "./Button";

const statusTone: Record<TicketStatus, string> = {
  waiting: "bg-mint-soft text-forest",
  serving: "bg-gold-soft text-gold-ink",
  completed: "bg-surface-2 text-ink-2",
  cancelled: "bg-danger-soft text-danger",
};

export function StatusBadge({ status, operator = false }: { status: TicketStatus; operator?: boolean }) {
  const { d } = useI18n();
  return (
    <span className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold ${statusTone[status]}`}>
      <span
        className={`size-1.5 rounded-full ${
          status === "waiting" ? "bg-emerald" : status === "serving" ? "bg-gold" : status === "cancelled" ? "bg-danger" : "bg-muted"
        }`}
      />
      {(operator ? d.statusOperator : d.status)[status]}
    </span>
  );
}

export function LiveIndicator({ state, tone = "light" }: { state: ChannelState; tone?: "light" | "dark" }) {
  const { d } = useI18n();
  const label = state === "live" ? d.common.live : state === "connecting" ? d.common.connecting : d.common.offline;
  const dot =
    state === "live" ? "bg-mint animate-pulse-dot" : state === "connecting" ? "bg-gold" : "bg-danger";
  return (
    <span
      className={`inline-flex items-center gap-2 text-xs font-semibold ${tone === "dark" ? "text-white/80" : "text-muted"}`}
      role="status"
      aria-live="polite"
    >
      <span className={`size-2 rounded-full ${dot}`} />
      {label}
    </span>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg bg-surface-2 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.4s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent ${className}`}
      aria-hidden="true"
    />
  );
}

export function ErrorNote({ error, onRetry }: { error: ApiError; onRetry?: () => void }) {
  const { d } = useI18n();
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger" role="alert">
      <AlertCircle className="size-[18px] shrink-0" />
      <span className="flex-1 font-semibold">{d.errors[error.kind]}</span>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="!h-9">
          {d.common.retry}
        </Button>
      )}
    </div>
  );
}

export function Empty({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-line-strong px-6 py-12 text-center">
      <div className="mb-4 grid size-12 place-items-center rounded-full bg-surface-2 text-forest">{icon}</div>
      <p className="max-w-xs font-semibold text-ink-2">{title}</p>
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
