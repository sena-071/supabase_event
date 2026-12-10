"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ChannelState, Queue, Ticket } from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { LogoMark } from "@/components/brand/Logo";
import { LiveIndicator } from "@/components/ui/bits";

const pad = (n: number) => String(n).padStart(3, "0");
const STOPS = ["waiting", "serving", "completed"] as const;

interface Props {
  ticket: Ticket;
  queue?: Queue;
  live: ChannelState;
  size?: "full" | "compact";
}

/**
 * The GEDAMAK ticket. Every value shown comes from the backend rows:
 * number, status and timestamps from public.tickets, the queue name and the
 * last issued number from public.queues. No position or wait estimate is
 * shown, because the contract does not expose one.
 */
export function DigitalTicket({ ticket, queue, live, size = "full" }: Props) {
  const { d, num, time } = useI18n();
  const reduce = useReducedMotion();
  const s = ticket.status;
  const turn = s === "serving";
  const done = s === "completed";
  const cancelled = s === "cancelled";
  const stopIndex = cancelled ? -1 : STOPS.indexOf(s as (typeof STOPS)[number]);
  const compact = size === "compact";

  const surface = cancelled
    ? "bg-[#33433d]"
    : done
      ? "bg-[linear-gradient(160deg,#0d4a39,#0a3a2d)]"
      : turn
        ? "bg-[linear-gradient(160deg,#0b5a42_0%,#06402f_55%,#053526_100%)]"
        : "bg-[linear-gradient(160deg,#0a523d_0%,#06402f_60%,#04382a_100%)]";

  return (
    <div className={`relative ${compact ? "" : "mx-auto w-full max-w-[25rem]"}`}>
      {/* "Your turn" halo: one gold pulse when the status flips to serving. */}
      <AnimatePresence>
        {turn && !reduce && (
          <motion.span
            key="halo"
            className="pointer-events-none absolute -inset-1 rounded-[26px] ring-2 ring-gold"
            initial={{ opacity: 0.9, scale: 1 }}
            animate={{ opacity: [0.9, 0, 0.6, 0], scale: [1, 1.05, 1.02, 1.08] }}
            transition={{ duration: 1.8, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>

      <motion.article
        layout
        aria-label={`${d.ticket.number} ${ticket.number} — ${d.status[s]}`}
        className={`on-dark relative overflow-hidden rounded-xl text-white shadow-ticket ${surface} ${
          turn ? "ring-1 ring-gold/70" : "ring-1 ring-white/10"
        }`}
      >
        {/* Fine guilloché lines, like security print on a pass. */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
          <defs>
            <pattern id={`g-${ticket.id}`} width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="11" cy="11" r="10" fill="none" stroke="#6EE7B7" strokeWidth=".6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#g-${ticket.id})`} />
        </svg>

        <div className={`relative ${compact ? "p-5" : "p-6 sm:p-7"}`}>
          <header className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2" dir="ltr">
              <LogoMark size={22} tone="dark" />
              <span className="text-xs font-extrabold tracking-[0.18em] text-white/90">GEDAMAK</span>
            </span>
            <LiveIndicator state={live} tone="dark" />
          </header>

          <p className={`mt-5 line-clamp-2 font-semibold text-mint/95 ${compact ? "text-sm" : "text-base"}`} dir="auto">
            {queue?.name ?? "—"}
          </p>

          <div className="mt-3 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-white/60">{d.ticket.number}</p>
              <div className="relative overflow-hidden" dir="ltr">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.p
                    key={ticket.number}
                    className={`numeral font-extrabold ${cancelled ? "text-white/45 line-through decoration-2" : turn ? "text-gold" : "text-white"} ${
                      compact ? "text-[3.5rem]" : "text-[5.5rem] sm:text-[6.25rem]"
                    }`}
                    initial={{ y: "60%", opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: "-60%", opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {pad(ticket.number)}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={s}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className={`mb-2 inline-flex h-8 items-center rounded-full px-3 text-xs font-bold ${
                  turn
                    ? "bg-gold text-forest"
                    : cancelled
                      ? "bg-white/10 text-white/70"
                      : done
                        ? "bg-white/12 text-white"
                        : "bg-mint/15 text-mint"
                }`}
              >
                {d.status[s]}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* Progress rail: waiting → at the counter → done */}
          {!cancelled && (
            <div className="mt-6" aria-hidden="true">
              <div className="relative h-1 rounded-full bg-white/12">
                <motion.div
                  className={`absolute inset-y-0 start-0 rounded-full ${turn ? "bg-gold" : "bg-mint"}`}
                  initial={false}
                  animate={{ width: `${(Math.max(stopIndex, 0) / 2) * 100}%` }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                />
                <div className="absolute inset-0 flex items-center justify-between">
                  {STOPS.map((stop, i) => (
                    <span
                      key={stop}
                      className={`size-3 rounded-full ring-[3px] transition-colors duration-500 ${
                        i < stopIndex
                          ? "bg-mint ring-[#06402f]"
                          : i === stopIndex
                            ? turn
                              ? "bg-gold ring-gold/30"
                              : "bg-white ring-mint/40"
                            : "bg-[#0a3d2e] ring-white/15"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-2.5 flex justify-between text-[0.6875rem] font-semibold text-white/55">
                {STOPS.map((stop, i) => (
                  <span key={stop} className={i === stopIndex ? "text-white" : ""}>
                    {d.ticket.steps[stop]}
                  </span>
                ))}
              </div>
            </div>
          )}

          {!compact && (
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={s}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className={`mt-6 min-h-12 text-sm leading-relaxed ${turn ? "font-semibold text-white" : "text-white/75"}`}
              >
                {turn
                  ? d.ticket.servingText
                  : done
                    ? d.ticket.completedText
                    : cancelled
                      ? d.ticket.cancelledText
                      : d.ticket.waitingText}
              </motion.p>
            </AnimatePresence>
          )}
        </div>

        {!compact && (
          <>
            {/* Tear line with punched notches, like a boarding pass. */}
            <div className="relative h-0" aria-hidden="true">
              <span className="absolute -start-3 -top-3 size-6 rounded-full bg-[var(--notch,var(--color-canvas))]" />
              <span className="absolute -end-3 -top-3 size-6 rounded-full bg-[var(--notch,var(--color-canvas))]" />
              <div className="mx-6 border-t-2 border-dashed border-white/15" />
            </div>
            <dl className="relative grid grid-cols-3 gap-3 px-6 py-5 text-xs sm:px-7">
              <div>
                <dt className="text-white/55">{d.ticket.issued}</dt>
                <dd className="mt-1 font-bold tnum">{time(ticket.created_at)}</dd>
              </div>
              <div>
                <dt className="text-white/55">{d.ticket.updated}</dt>
                <dd className="mt-1 font-bold tnum">{time(ticket.updated_at)}</dd>
              </div>
              <div>
                <dt className="text-white/55">{d.ticket.lastIssued}</dt>
                <dd className="mt-1 font-bold tnum">{queue ? `N° ${num(queue.last_ticket_number)}` : "—"}</dd>
              </div>
            </dl>
          </>
        )}
      </motion.article>
    </div>
  );
}
