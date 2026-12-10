"use client";

import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getApi, toApiError, type ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { MIN_PASSWORD, isEmail } from "@/lib/validate";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { ErrorNote } from "@/components/ui/bits";

export default function RegisterPage() {
  const { d } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errs, setErrs] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const v = {
      email: isEmail(email) ? undefined : d.auth.v.email,
      password: password.length >= MIN_PASSWORD ? undefined : d.auth.v.password,
    };
    setErrs(v);
    if (v.email || v.password) return;
    setBusy(true);
    setError(null);
    try {
      // Public sign-up creates a customer account only; no role is sent.
      const r = await getApi().signUp(email, password);
      if (r.needsConfirmation) {
        setConfirmSent(true);
        setBusy(false);
      } else {
        router.replace("/app");
      }
    } catch (err) {
      setError(toApiError(err));
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title={d.auth.registerTitle}
      lead={d.auth.registerLead}
      footer={
        <>
          {d.auth.haveAccount}{" "}
          <Link href="/login" className="font-semibold text-emerald underline-offset-4 hover:underline">
            {d.auth.signInLink}
          </Link>
          <p className="mt-2 text-xs">{d.auth.customerOnly}</p>
        </>
      }
    >
      {confirmSent ? (
        <div className="rounded-xl bg-mint-soft p-6 text-forest" role="status">
          <MailCheck className="size-7" />
          <p className="mt-3 font-semibold">{d.auth.confirmEmail}</p>
          <ButtonLink href="/login" className="mt-5">
            {d.auth.signInLink}
          </ButtonLink>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-5">
          {error && <ErrorNote error={error} />}
          <Field label={d.auth.email} type="email" autoComplete="email" inputMode="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} error={errs.email} />
          <Field
            label={d.auth.password}
            type="password"
            autoComplete="new-password"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errs.password}
            hint={d.auth.v.password}
          />
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            {d.auth.signUp}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
