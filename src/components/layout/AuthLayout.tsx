"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { LangSwitch } from "./LangSwitch";

export function AuthLayout({ title, lead, children, footer }: { title: string; lead: string; children: ReactNode; footer?: ReactNode }) {
  const { d } = useI18n();
  return (
    <div className="grid min-h-[calc(100dvh-var(--banner,0px))] lg:grid-cols-[1fr_minmax(0,34rem)]">
      <div className="flex flex-col">
        <div className="wrap flex h-16 items-center justify-between lg:max-w-none">
          <Link href="/" aria-label="GEDAMAK" className="rounded-md">
            <Logo />
          </Link>
          <LangSwitch />
        </div>
        <main id="main" className="flex flex-1 items-center">
          <div className="wrap max-w-[26rem] py-12">
            <h1 className="text-3xl font-extrabold">{title}</h1>
            <p className="mt-2 text-muted">{lead}</p>
            <div className="mt-8">{children}</div>
            {footer && <div className="mt-8 border-t border-line pt-6 text-sm text-muted">{footer}</div>}
          </div>
        </main>
      </div>
      <aside className="on-dark relative hidden overflow-hidden bg-forest text-white lg:flex lg:flex-col lg:justify-between lg:p-12" aria-hidden="true">
        <svg className="absolute -end-40 -top-40 size-[36rem] text-mint/[0.07]" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="9" />
        </svg>
        <LogoMark size={40} tone="dark" />
        <div className="relative">
          <p className="numeral text-[9rem] font-extrabold text-white/95" dir="ltr">
            042
          </p>
          <p className="mt-6 max-w-[20ch] text-2xl font-bold leading-snug">{d.brand.slogan}</p>
        </div>
      </aside>
    </div>
  );
}
