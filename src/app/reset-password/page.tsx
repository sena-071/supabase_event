"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getApi, toApiError, type ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { MIN_PASSWORD } from "@/lib/validate";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { ErrorNote } from "@/components/ui/bits";
import { useToast } from "@/components/ui/Toast";

/** Landing page of the Supabase recovery email link (the SDK reads the session from the URL). */
export default function ResetPasswordPage() {
  const { d } = useI18n();
  const router = useRouter();
  const toast = useToast();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [errs, setErrs] = useState<{ pw?: string; pw2?: string }>({});
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const v = {
      pw: pw.length >= MIN_PASSWORD ? undefined : d.auth.v.password,
      pw2: pw === pw2 ? undefined : d.auth.v.match,
    };
    setErrs(v);
    if (v.pw || v.pw2) return;
    setBusy(true);
    setError(null);
    try {
      await getApi().updatePassword(pw);
      toast(d.auth.passwordSaved);
      router.replace("/app");
    } catch (e2) {
      setError(toApiError(e2));
      setBusy(false);
    }
  }

  return (
    <AuthLayout title={d.auth.resetTitle} lead={d.auth.resetLead}>
      <form onSubmit={submit} noValidate className="space-y-5">
        {error && <ErrorNote error={error} />}
        <Field label={d.auth.newPassword} type="password" autoComplete="new-password" dir="ltr" value={pw} onChange={(e) => setPw(e.target.value)} error={errs.pw} />
        <Field label={d.auth.confirmPassword} type="password" autoComplete="new-password" dir="ltr" value={pw2} onChange={(e) => setPw2(e.target.value)} error={errs.pw2} />
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          {d.auth.savePassword}
        </Button>
      </form>
    </AuthLayout>
  );
}
