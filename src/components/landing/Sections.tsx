"use client";

import { Banknote, BellRing, Check, GraduationCap, HeartPulse, Headset, Landmark, Minus, Search, Ticket } from "lucide-react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { LogoMark } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";

/* ── Problem → solution ─────────────────────────────────────────────── */

export function Compare() {
  const { d } = useI18n();
  const L = d.landing;
  return (
    <section className="py-24 sm:py-32" aria-labelledby="cmp-title">
      <div className="wrap">
        <h2 id="cmp-title" className="max-w-[22ch] text-3xl font-extrabold sm:text-4xl">
          {L.problemTitle}
        </h2>
        <p className="mt-4 max-w-[40rem] text-lg text-muted">{L.problemLead}</p>

        <div className="mt-14 grid overflow-hidden rounded-xl ring-1 ring-line md:grid-cols-2">
          {/* Before: a packed, undifferentiated line */}
          <div className="bg-surface p-7 sm:p-9">
            <p className="text-sm font-bold text-muted">{L.before}</p>
            <div className="mt-6 flex h-24 items-end gap-1.5" aria-hidden="true" dir="ltr">
              {Array.from({ length: 22 }).map((_, i) => (
                <span
                  key={i}
                  className="w-full rounded-t-full bg-line-strong"
                  style={{ height: `${58 + ((i * 37) % 30)}%` }}
                />
              ))}
            </div>
            <ul className="mt-8 space-y-3.5">
              {L.beforeItems.map((t) => (
                <li key={t} className="flex gap-3 text-ink-2">
                  <Minus className="mt-1 size-4 shrink-0 text-muted" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {/* After: one ticket, a clear rail */}
          <div className="on-dark bg-forest p-7 text-white sm:p-9">
            <p className="text-sm font-bold text-mint">{L.after}</p>
            <div className="mt-6 flex h-24 items-center gap-3" aria-hidden="true" dir="ltr">
              <span className="numeral text-5xl font-extrabold text-gold">042</span>
              <div className="flex flex-1 items-center gap-1.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-2 flex-1 rounded-full ${i === 1 ? "bg-mint" : i === 0 ? "bg-white/40" : "bg-white/12"}`} />
                ))}
              </div>
            </div>
            <ul className="mt-8 space-y-3.5">
              {L.afterItems.map((t) => (
                <li key={t} className="flex gap-3 text-white/90">
                  <Check className="mt-1 size-4 shrink-0 text-mint" strokeWidth={3} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── How it works: a real 3-step sequence, each with its own UI fragment ── */

export function Steps() {
  const { d } = useI18n();
  const L = d.landing;
  const fragments = [<FragQueues key="q" />, <FragTicket key="t" />, <FragTurn key="n" />];
  return (
    <section id="how" className="scroll-mt-20 bg-surface py-24 sm:py-32" aria-labelledby="how-title">
      <div className="wrap">
        <h2 id="how-title" className="max-w-[20ch] text-3xl font-extrabold sm:text-4xl">
          {L.stepsTitle}
        </h2>
        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {L.steps.map((s, i) => (
            <li
              key={s.t}
              className="group flex flex-col rounded-xl bg-canvas p-6 ring-1 ring-line transition-[transform,box-shadow] duration-300 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex h-44 items-center justify-center rounded-lg bg-surface ring-1 ring-line">{fragments[i]}</div>
              <div className="mt-6 flex items-baseline gap-3">
                <span className="numeral text-2xl font-extrabold text-emerald">{i + 1}</span>
                <h3 className="text-xl font-bold">{s.t}</h3>
              </div>
              <p className="mt-2 text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FragQueues() {
  const { d } = useI18n();
  return (
    <div className="w-[85%] space-y-2" aria-hidden="true">
      <div className="flex h-9 items-center gap-2 rounded-md bg-canvas px-3 text-xs text-muted ring-1 ring-line">
        <Search className="size-3.5" />
        {d.home.search}
      </div>
      {[d.landing.sectors[0].t, d.landing.sectors[1].t].map((t, i) => (
        <div key={t} className={`flex h-10 items-center justify-between rounded-md px-3 text-xs font-semibold ring-1 ${i === 0 ? "bg-mint-soft ring-emerald/30" : "ring-line"}`}>
          {t}
          <span className="size-1.5 rounded-full bg-emerald" />
        </div>
      ))}
    </div>
  );
}

function FragTicket() {
  return (
    <div className="flex h-28 w-40 flex-col justify-between rounded-lg bg-forest p-3 text-white shadow-ticket" aria-hidden="true">
      <span className="inline-flex items-center gap-1.5" dir="ltr">
        <LogoMark size={14} tone="dark" />
        <span className="text-[0.5625rem] font-extrabold tracking-[0.18em]">GEDAMAK</span>
      </span>
      <span className="numeral text-5xl font-extrabold" dir="ltr">
        042
      </span>
    </div>
  );
}

function FragTurn() {
  const { d } = useI18n();
  return (
    <div className="flex flex-col items-center gap-3" aria-hidden="true">
      <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-mint-soft px-3 text-xs font-bold text-forest line-through decoration-forest/40">
        {d.status.waiting}
      </span>
      <span className="inline-flex h-10 items-center gap-2 rounded-full bg-gold px-4 text-sm font-bold text-forest shadow-soft transition-transform duration-500 group-hover:scale-105">
        <BellRing className="size-4" />
        {d.status.serving}
      </span>
    </div>
  );
}

/* ── Sectors ────────────────────────────────────────────────────────── */

const sectorIcons = [Landmark, HeartPulse, Banknote, GraduationCap, Headset];

export function Sectors() {
  const { d } = useI18n();
  const L = d.landing;
  return (
    <section id="sectors" className="scroll-mt-20 py-24 sm:py-32" aria-labelledby="sec-title">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-12">
          <h2 id="sec-title" className="text-3xl font-extrabold sm:text-4xl lg:col-span-6">
            {L.sectorsTitle}
          </h2>
          <p className="self-end text-lg text-muted lg:col-span-5 lg:col-start-8">{L.sectorsLead}</p>
        </div>
        <ul className="mt-14 grid border-y border-line sm:grid-cols-2 lg:grid-cols-5">
          {L.sectors.map((s, i) => {
            const Icon = sectorIcons[i];
            return (
              <li
                key={s.t}
                className="group border-line py-8 max-lg:border-b max-lg:last:border-b-0 sm:max-lg:[&:nth-child(odd)]:border-e sm:max-lg:px-6 lg:border-e lg:px-6 lg:first:ps-0 lg:last:border-e-0 lg:last:pe-0"
              >
                <span className="grid size-12 place-items-center rounded-lg bg-forest text-mint transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-0.5">
                  <Icon className="size-[22px]" strokeWidth={1.8} />
                </span>
                <h3 className="mt-5 text-lg font-bold">{s.t}</h3>
                <p className="mt-1.5 text-sm text-muted">{s.d}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ── Benefits ───────────────────────────────────────────────────────── */

export function Benefits() {
  const { d } = useI18n();
  const L = d.landing;
  return (
    <section id="benefits" className="scroll-mt-20 pb-24 sm:pb-32" aria-labelledby="ben-title">
      <div className="wrap">
        <h2 id="ben-title" className="text-3xl font-extrabold sm:text-4xl">
          {L.benefitsTitle}
        </h2>
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <BenefitList title={L.citizens} items={L.citizenItems} icon={<Ticket className="size-5" />} />
          <BenefitList title={L.institutions} items={L.institutionItems} icon={<Landmark className="size-5" />} dark />
        </div>
      </div>
    </section>
  );
}

function BenefitList({ title, items, icon, dark }: { title: string; items: string[]; icon: React.ReactNode; dark?: boolean }) {
  return (
    <div className={`rounded-xl p-7 sm:p-9 ${dark ? "on-dark bg-forest text-white" : "bg-surface ring-1 ring-line"}`}>
      <div className="flex items-center gap-3">
        <span className={`grid size-10 place-items-center rounded-md ${dark ? "bg-white/10 text-mint" : "bg-mint-soft text-forest"}`}>{icon}</span>
        <h3 className="text-xl font-bold">{title}</h3>
      </div>
      <ul className="mt-7 divide-y divide-current/10">
        {items.map((t) => (
          <li key={t} className={`flex items-center gap-3 py-4 ${dark ? "text-white/90" : "text-ink-2"}`}>
            <Check className={`size-4 shrink-0 ${dark ? "text-mint" : "text-emerald"}`} strokeWidth={3} />
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Closing: both slogans, set large, in both scripts ──────────────── */

export function Closing() {
  const { d, dir } = useI18n();
  const align = { textAlign: dir === "rtl" ? "right" : "left" } as const;
  const { user } = useAuth();
  return (
    <section className="on-dark relative overflow-hidden bg-forest text-white" aria-labelledby="close-title">
      <svg className="pointer-events-none absolute -bottom-64 -start-40 size-[40rem] text-mint/[0.06]" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="9" />
      </svg>
      <div className="wrap relative py-24 sm:py-32">
        <p className="text-[2rem] font-bold leading-[1.35] text-mint sm:text-[2.75rem]" lang="ar" dir="rtl" style={{ fontFamily: "var(--font-ar)", ...align }}>
          وقتك مهم، وانتظارك أصبح أكثر ذكاءً.
        </p>
        <p className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.75rem]" lang="fr" dir="ltr" style={align}>
          Votre temps compte. Attendez autrement.
        </p>
        <div className="mt-14 flex flex-col gap-6 border-t border-white/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="close-title" className="text-2xl font-bold">
              {d.landing.closeTitle}
            </h2>
            <p className="mt-1.5 text-white/70">{d.landing.closeLead}</p>
          </div>
          <ButtonLink href={user ? "/app" : "/register"} variant="light" size="lg">
            {d.landing.ctaTicket}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
