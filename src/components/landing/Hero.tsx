"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { LogoMark } from "@/components/brand/Logo";
import { ButtonLink, buttonClass } from "@/components/ui/Button";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const { d } = useI18n();
  const { user } = useAuth();
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      {/* One large ring from the mark, sitting behind the ticket. */}
      <svg
        className="pointer-events-none absolute -end-[18rem] top-[-6rem] h-[52rem] w-[52rem] text-emerald/[0.07] max-lg:-end-[26rem] max-lg:top-[18rem]"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="9" />
      </svg>

      <div className="wrap relative grid items-center gap-12 pb-20 pt-10 sm:pt-16 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-12 lg:gap-8 lg:pb-24">
        <div className="lg:col-span-7">
          <motion.h1
            id="hero-title"
            className="max-w-[15ch] text-[2.5rem] font-extrabold leading-[1.02] sm:text-[3.5rem] lg:text-[4.25rem]"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
          >
            {d.landing.heroTitle}
          </motion.h1>
          <motion.p
            className="mt-6 max-w-[34rem] text-lg text-ink-2 sm:text-xl"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease }}
          >
            {d.landing.heroLead}
          </motion.p>
          <motion.div
            className="mt-9 flex flex-col gap-3 sm:flex-row"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
          >
            <ButtonLink href={user ? "/app" : "/register"} size="lg" className="group">
              {d.landing.ctaTicket}
              <ArrowRight className="flip-rtl size-[18px] transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
            </ButtonLink>
            <a href="#how" className={buttonClass("secondary", "lg")}>
              {d.landing.ctaHow}
            </a>
          </motion.div>
          <motion.p
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-forest"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
          >
            <span className="grid size-5 place-items-center rounded-full bg-mint-soft">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            {d.landing.heroFact}
          </motion.p>
        </div>

        <motion.div
          className="lg:col-span-5"
          initial={{ opacity: 0, y: 28, rotate: -1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1, delay: 0.15, ease }}
        >
          <AheadTicket />
        </motion.div>
      </div>
    </section>
  );
}

/**
 * The hero's one moment: "قدّامك" — the people ahead of you — counting down
 * until the ticket turns gold. Illustrative preview, not live data.
 */
function AheadTicket() {
  const { d, lang } = useI18n();
  const reduce = useReducedMotion();
  const [ahead, setAhead] = useState(3);
  const [paused, setPaused] = useState(false);
  const QUEUE = 5;

  useEffect(() => {
    if (reduce || paused) return;
    const id = setInterval(() => setAhead((a) => (a <= 0 ? 4 : a - 1)), 2400);
    return () => clearInterval(id);
  }, [reduce, paused]);

  const turn = ahead === 0;
  const myNumber = 42;
  const nowServing = myNumber - ahead - 1;

  return (
    <figure className="relative mx-auto w-full max-w-[27.5rem] lg:me-0" aria-label={d.landing.railPreview}>
      <div
        className={`on-dark relative overflow-hidden rounded-xl p-7 text-white shadow-ticket sm:p-8 ring-1 transition-[box-shadow] duration-700 ${
          turn ? "ring-gold/80" : "ring-white/10"
        } bg-[linear-gradient(160deg,#0a523d_0%,#06402f_60%,#04382a_100%)]`}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" aria-hidden="true">
          <defs>
            <pattern id="hero-g" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="11" cy="11" r="10" fill="none" stroke="#6EE7B7" strokeWidth=".6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-g)" />
        </svg>

        <div className="relative flex items-center justify-between">
          <span className="inline-flex items-center gap-2" dir="ltr">
            <LogoMark size={22} tone="dark" />
            <span className="text-xs font-extrabold tracking-[0.18em] text-white/90">GEDAMAK</span>
          </span>
          <button
            onClick={() => setPaused((p) => !p)}
            className="grid size-9 place-items-center rounded-full bg-white/10 text-white/80 hover:bg-white/15"
            aria-label={paused ? "Play" : "Pause"}
          >
            {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
        </div>

        <p className="relative mt-5 text-sm font-semibold text-mint/95">{d.landing.railQueue}</p>

        <div className="relative mt-4 flex items-end gap-5">
          <div className="relative h-[8.5rem] w-[6.25rem] overflow-hidden" dir="ltr">
            {[0, 1, 2, 3, 4].map((n) =>
              n === ahead ? (
                <motion.span
                  key={`${n}`}
                  className={`numeral absolute inset-x-0 bottom-0 block text-[8.5rem] font-extrabold ${turn ? "text-gold" : "text-white"}`}
                  initial={reduce ? false : { y: "70%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, ease }}
                >
                  {n}
                </motion.span>
              ) : null,
            )}
          </div>
          <div className="pb-3">
            <p className={`text-2xl font-bold ${lang === "ar" ? "" : "leading-tight"}`}>
              {turn ? d.landing.railTurn : d.landing.railAhead}
            </p>
            <p className="mt-1 text-sm text-white/65 tnum" dir="ltr">
              {d.landing.railTicket} N° {String(myNumber).padStart(3, "0")}
            </p>
          </div>
        </div>

        {/* The rail: people ahead, then you. */}
        <div className="relative mt-7" aria-hidden="true">
          <div className="flex items-center gap-2" dir="ltr">
            <span className="me-1 inline-flex h-8 items-center rounded-full bg-white/10 px-2.5 text-[0.6875rem] font-bold text-white/80">
              {d.landing.railNow} {String(Math.max(nowServing, 0)).padStart(3, "0")}
            </span>
            {Array.from({ length: QUEUE }).map((_, i) => {
              const isMe = i === ahead;
              return (
                <span
                  key={i}
                  className={`h-2.5 flex-1 rounded-full transition-colors duration-500 ${
                    isMe ? (turn ? "bg-gold" : "bg-mint") : i < ahead ? "bg-white/35" : "bg-white/10"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
      {/* Stub below the tear line */}
      <div className="relative mx-auto -mt-px flex w-[92%] items-center justify-between rounded-b-lg bg-surface px-5 py-3.5 text-xs font-semibold text-muted shadow-soft ring-1 ring-line">
        <span>{d.brand.slogan}</span>
      </div>
    </figure>
  );
}
