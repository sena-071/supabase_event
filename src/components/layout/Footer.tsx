"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Logo } from "@/components/brand/Logo";
import { LangSwitch } from "./LangSwitch";

export function Footer() {
  const { d } = useI18n();
  const col = "flex h-9 items-center text-sm text-ink-2 hover:text-emerald";
  return (
    <footer className="border-t border-line bg-canvas">
      <div className="wrap grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted">{d.landing.footerNote}</p>
          <div className="mt-6">
            <LangSwitch />
          </div>
        </div>
        <nav className="md:col-span-3 md:col-start-7" aria-label={d.landing.footerProduct}>
          <p className="mb-2 text-sm font-bold">{d.landing.footerProduct}</p>
          <Link className={col} href="/#how">{d.nav.how}</Link>
          <Link className={col} href="/#sectors">{d.nav.sectors}</Link>
          <Link className={col} href="/#benefits">{d.nav.benefits}</Link>
        </nav>
        <nav className="md:col-span-3" aria-label={d.landing.footerAccount}>
          <p className="mb-2 text-sm font-bold">{d.landing.footerAccount}</p>
          <Link className={col} href="/login">{d.nav.login}</Link>
          <Link className={col} href="/register">{d.auth.createOne}</Link>
          <Link className={col} href="/operator">{d.nav.operator}</Link>
        </nav>
      </div>
      <div className="wrap border-t border-line py-6 text-xs text-muted">© {new Date().getFullYear()} GEDAMAK · قدّامك</div>
    </footer>
  );
}
