"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { useI18n, type Lang } from "@/lib/i18n/I18nProvider";

const opts: { id: Lang; label: string; name: string }[] = [
  { id: "ar", label: "ع", name: "العربية" },
  { id: "fr", label: "FR", name: "Français" },
];

export function LangSwitch({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { lang, setLang, d } = useI18n();
  const uid = useId();
  return (
    <div
      role="radiogroup"
      aria-label={d.nav.language}
      className={`relative inline-flex h-10 items-center rounded-full p-1 ${
        tone === "dark" ? "bg-white/10" : "bg-surface-2"
      }`}
      dir="ltr"
    >
      {opts.map((o) => {
        const on = lang === o.id;
        return (
          <button
            key={o.id}
            role="radio"
            aria-checked={on}
            aria-label={o.name}
            lang={o.id}
            onClick={() => setLang(o.id)}
            className={`relative z-10 h-8 min-w-11 rounded-full px-3 text-sm font-bold transition-colors duration-200 ${
              on ? (tone === "dark" ? "text-forest" : "text-ink") : tone === "dark" ? "text-white/70" : "text-muted"
            } ${o.id === "ar" ? "font-[family-name:var(--font-plex-ar)] text-base" : ""}`}
          >
            {on && (
              <motion.span
                layoutId={`lang-pill-${uid}`}
                className={`absolute inset-0 -z-10 rounded-full ${tone === "dark" ? "bg-white" : "bg-surface shadow-soft"}`}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
