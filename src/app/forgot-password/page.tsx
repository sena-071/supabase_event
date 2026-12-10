"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { getApi, toApiError, type ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { isEmail } from "@/lib/validate";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { ErrorNote } from "@/components/ui/bits";

export default function ForgotPasswordPage() {
  const { d } = useI18n();
  const [email, setEmail] = useState("");
  const [err, setErr] = useState<string>();
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!isEmail(email)) return setErr(d.auth.v.email);
    setErr(undefined);
    setBusy(true);
    setError(null);
    try {
      await getApi().requestPasswordReset(email, `${window.location.origin}/reset-password`);
      setSent(true);
    } catch (e2) {
      setError(toApiError(e2));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title={d.auth.forgotTitle}
      lead={d.auth.forgotLead}
      footer={
        <Link href="/login" className="font-semibold text-emerald underline-offset-4 hover:underline">
          {d.auth.signInLink}
        </Link>
      }
    >
      {sent ? (
        <p className="rounded-xl bg-mint-soft p-5 font-semibold text-forest" role="status">
          {d.auth.linkSent}
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          {error && <ErrorNote error={error} />}
          <Field label={d.auth.email} type="email" autoComplete="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} error={err} />
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            {d.auth.sendLink}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
