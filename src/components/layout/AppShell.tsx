"use client";

import { motion } from "motion/react";
import { BarChart3, Home, MonitorSmartphone, Ticket, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useOperatorHint } from "@/lib/hooks/useOperatorHint";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Logo } from "@/components/brand/Logo";
import { Spinner } from "@/components/ui/Spinner";
import { LangSwitch } from "./LangSwitch";

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
  match: (p: string) => boolean;
}

/** Protected area: redirects to /login when there is no session. */
export function AppShell({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const { d } = useI18n();
  const router = useRouter();
  const path = usePathname();
  const operator = useOperatorHint(user?.id);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(path)}`);
  }, [ready, user, path, router]);

  if (!ready || !user) {
    return (
      <div className="grid min-h-[60dvh] place-items-center text-muted">
        <Spinner className="size-6" />
      </div>
    );
  }

  const items: NavItem[] = [
    { href: "/app", label: d.nav.home, icon: Home, match: (p) => p === "/app" || p.startsWith("/app/queues") },
    { href: "/app/tickets", label: d.nav.tickets, icon: Ticket, match: (p) => p.startsWith("/app/tickets") },
    ...(operator || path.startsWith("/operator") || path.startsWith("/admin")
      ? [
          { href: "/operator", label: d.nav.operator, icon: MonitorSmartphone, match: (p: string) => p.startsWith("/operator") },
          { href: "/admin", label: d.nav.admin, icon: BarChart3, match: (p: string) => p.startsWith("/admin") },
        ]
      : []),
    { href: "/app/account", label: d.nav.account, icon: UserRound, match: (p) => p.startsWith("/app/account") },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-[80] rounded-md bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:start-3 focus:top-3">
        {d.common.skip}
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="wrap flex h-16 items-center gap-6">
          <Link href="/app" aria-label="GEDAMAK" className="rounded-md">
            <Logo />
          </Link>
          <nav className="hidden h-full items-stretch md:flex" aria-label="App">
            {items.map((it) => {
              const on = it.match(path);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex items-center px-3.5 text-sm font-semibold transition-colors ${on ? "text-ink" : "text-muted hover:text-ink"}`}
                >
                  {it.label}
                  {on && (
                    <motion.span
                      layoutId="app-nav-underline"
                      className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-emerald"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
          <div className="ms-auto">
            <LangSwitch />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1 pb-28 md:pb-16">
        {children}
      </main>

      {/* Mobile tab bar */}
      <nav
        className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pt-1.5 backdrop-blur-md md:hidden"
        aria-label="App"
      >
        <ul className="mx-auto flex max-w-md">
          {items.map((it) => {
            const on = it.match(path);
            const Icon = it.icon;
            return (
              <li key={it.href} className="flex-1">
                <Link
                  href={it.href}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex h-14 flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold ${on ? "text-forest" : "text-muted"}`}
                >
                  {on && (
                    <motion.span
                      layoutId="tab-pill"
                      className="absolute top-1 h-8 w-14 rounded-full bg-mint-soft"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <Icon className="relative size-5" strokeWidth={on ? 2.4 : 2} />
                  <span className="relative">{it.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
