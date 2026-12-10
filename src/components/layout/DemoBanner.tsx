"use client";

import { FlaskConical } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { apiMode, getApi } from "@/lib/api";
import { DEMO_ACCOUNTS, resetMockData } from "@/lib/api/mock-adapter";
import { useI18n } from "@/lib/i18n/I18nProvider";

/** Visible on every screen whenever the app runs on the local demo adapter. */
export function DemoBanner() {
  const { d } = useI18n();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  if (apiMode !== "mock") return null;
  return (
    <div className="border-b border-gold/40 bg-gold-soft text-gold-ink">
      <div className="wrap flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-xs font-semibold">
        <FlaskConical className="size-4 shrink-0" aria-hidden="true" />
        <span className="flex-1">
          <span className="sm:hidden">{d.demo.short}</span>
          <span className="max-sm:hidden">{d.demo.banner}</span>
        </span>
        <button
          className="underline decoration-gold underline-offset-4 hover:decoration-2"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {d.demo.accounts}
        </button>
      </div>
      {open && (
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 pb-3 text-xs" dir="ltr">
          <span>
            <b>{d.demo.customer}</b> {DEMO_ACCOUNTS.customer.email} / {DEMO_ACCOUNTS.customer.password}
          </span>
          <span>
            <b>{d.demo.operator}</b> {DEMO_ACCOUNTS.operator.email} / {DEMO_ACCOUNTS.operator.password}
          </span>
          <span className="opacity-80" dir="auto">
            {d.demo.tip}
          </span>
          <button
            className="font-bold underline underline-offset-4"
            onClick={async () => {
              resetMockData();
              await getApi().signOut(); // clears this tab's demo session and notifies the app
              setOpen(false);
              router.push("/");
            }}
          >
            {d.demo.reset}
          </button>
        </div>
      )}
    </div>
  );
}
