"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import ar from "./ar";
import fr, { type Dict } from "./fr";

export type Lang = "fr" | "ar";
export const LANG_KEY = "gedamak.lang";
const dicts: Record<Lang, Dict> = { fr, ar };

interface I18n {
  lang: Lang;
  dir: "ltr" | "rtl";
  d: Dict;
  setLang: (l: Lang) => void;
  /** Ticket numbers and counts always use Western digits for legibility at the counter. */
  num: (n: number) => string;
  time: (iso: string) => string;
  dateTime: (iso: string) => string;
}

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");

  // The inline head script already applied the saved language to <html>; adopt it.
  useEffect(() => {
    const l = document.documentElement.lang === "ar" ? "ar" : "fr";
    setLangState(l);
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(LANG_KEY, l);
    } catch {
      /* private mode */
    }
  }, []);

  useEffect(() => {
    const el = document.documentElement;
    el.lang = lang;
    el.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = dicts[lang].meta.title;
  }, [lang]);

  const value = useMemo<I18n>(() => {
    const locale = lang === "ar" ? "ar-MR-u-nu-latn" : "fr-FR";
    const nf = new Intl.NumberFormat(locale);
    const tf = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" });
    const dtf = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    return {
      lang,
      dir: lang === "ar" ? "rtl" : "ltr",
      d: dicts[lang],
      setLang,
      num: (n) => nf.format(n),
      time: (iso) => tf.format(new Date(iso)),
      dateTime: (iso) => dtf.format(new Date(iso)),
    };
  }, [lang, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n outside I18nProvider");
  return v;
}

/** Runs before paint so Arabic visitors never see an LTR flash. */
export const langBootScript = `try{var l=localStorage.getItem("${LANG_KEY}");if(!l){l=(navigator.language||"").slice(0,2)==="ar"?"ar":"fr"}var h=document.documentElement;h.lang=l;h.dir=l==="ar"?"rtl":"ltr"}catch(e){}`;
