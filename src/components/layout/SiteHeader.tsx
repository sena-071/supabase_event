"use client";

import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Logo } from "@/components/brand/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { LangSwitch } from "./LangSwitch";

export function SiteHeader() {
  const { d } = useI18n();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: "#how", label: d.nav.how },
    { href: "#sectors", label: d.nav.sectors },
    { href: "#benefits", label: d.nav.benefits },
  ];
  const cta = user ? "/app" : "/register";

  return (
    <>
      <a href="#main" className="sr-only z-[80] rounded-md bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
        {d.common.skip}
      </a>
      <header
        className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-300 ${
          scrolled ? "bg-canvas/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <nav className="wrap flex h-16 items-center gap-6" aria-label="Main">
          <Link href="/" aria-label="GEDAMAK" className="shrink-0 rounded-md">
            <Logo />
          </Link>
          <ul className="ms-4 hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="group relative inline-flex h-10 items-center px-3 text-sm font-semibold text-ink-2 hover:text-ink"
                >
                  {l.label}
                  <span className="absolute inset-x-3 bottom-2 h-px origin-[var(--o,left)] scale-x-0 bg-emerald transition-transform duration-300 ease-[var(--ease-out)] group-hover:scale-x-100 rtl:[--o:right]" />
                </a>
              </li>
            ))}
          </ul>
          <div className="ms-auto hidden items-center gap-3 md:flex">
            <LangSwitch />
            {!user && (
              <Link href="/login" className="inline-flex h-11 items-center px-3 text-sm font-semibold text-ink-2 hover:text-ink">
                {d.nav.login}
              </Link>
            )}
            <ButtonLink href={cta}>{user ? d.nav.tickets : d.nav.getTicket}</ButtonLink>
          </div>
          <button
            className="ms-auto grid size-11 place-items-center rounded-md text-ink md:hidden"
            aria-label={d.nav.menu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-6" />
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={d.nav.menu}
            className="on-dark fixed inset-0 z-[65] flex flex-col bg-forest text-white md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
            transition={{ duration: 0.24 }}
          >
            <div className="wrap flex h-16 items-center justify-between">
              <Logo tone="dark" />
              <button className="grid size-11 place-items-center rounded-md" aria-label={d.common.close} onClick={() => setOpen(false)}>
                <X className="size-6" />
              </button>
            </div>
            <motion.ul
              className="wrap mt-6 flex flex-col"
              initial="h"
              animate="s"
              variants={{ s: { transition: { staggerChildren: 0.05, delayChildren: 0.06 } } }}
            >
              {[...links, { href: "/login", label: d.nav.login }].map((l) => (
                <motion.li
                  key={l.href}
                  variants={{ h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0 } }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex h-16 items-center border-b border-white/10 text-2xl font-bold"
                  >
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </motion.ul>
            <div className="wrap safe-bottom mt-auto flex flex-col gap-4 pb-6">
              <LangSwitch tone="dark" />
              <ButtonLink href={cta} variant="light" size="lg" className="w-full">
                {user ? d.nav.tickets : d.nav.getTicket}
              </ButtonLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
