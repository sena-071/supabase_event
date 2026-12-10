"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getApi } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { PageHead } from "@/components/app/PageHead";
import { LangSwitch } from "@/components/layout/LangSwitch";
import { Button } from "@/components/ui/Button";

export default function AccountPage() {
  const { d } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    try {
      await getApi().signOut();
    } finally {
      router.replace("/");
    }
  }

  const row = "flex min-h-16 flex-wrap items-center justify-between gap-3 px-5 py-3";
  return (
    <div className="wrap max-w-2xl">
      <PageHead title={d.account.title} />
      <dl className="divide-y divide-line overflow-hidden rounded-xl bg-surface ring-1 ring-line">
        <div className={row}>
          <dt className="text-sm text-muted">{d.account.email}</dt>
          <dd className="font-semibold" dir="ltr">
            {user?.email}
          </dd>
        </div>
        <div className={row}>
          <dt className="text-sm text-muted">{d.account.language}</dt>
          <dd>
            <LangSwitch />
          </dd>
        </div>
        <div className={row}>
          <dt className="text-sm text-muted">{d.nav.operator}</dt>
          <dd>
            <Link href="/operator" className="text-sm font-semibold text-emerald underline-offset-4 hover:underline">
              {d.operator.pick}
            </Link>
          </dd>
        </div>
        <div className={row}>
          <dt className="text-sm text-muted">{d.auth.password}</dt>
          <dd>
            <Link href="/reset-password" className="text-sm font-semibold text-emerald underline-offset-4 hover:underline">
              {d.account.password}
            </Link>
          </dd>
        </div>
      </dl>
      <Button variant="danger" className="mt-8" onClick={signOut} loading={busy} icon={<LogOut className="flip-rtl size-4" />}>
        {d.account.signOut}
      </Button>
    </div>
  );
}
