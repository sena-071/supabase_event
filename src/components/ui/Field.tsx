"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type InputHTMLAttributes } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  hint?: string;
}

export function Field({ label, error, hint, type = "text", className = "", ...rest }: Props) {
  const id = useId();
  const { d } = useI18n();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink-2">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && shown ? "text" : type}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy}
          className={
            "h-12 w-full rounded-md bg-surface px-3.5 text-base text-ink ring-1 ring-inset ring-line-strong " +
            "placeholder:text-muted/70 transition-shadow duration-150 outline-none " +
            "focus:ring-2 focus:ring-emerald aria-[invalid]:ring-danger " +
            (isPassword ? "pe-12" : "")
          }
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            className="absolute inset-y-0 end-0 grid w-12 place-items-center rounded-e-md text-muted hover:text-ink"
            aria-label={shown ? d.auth.hide : d.auth.show}
            aria-pressed={shown}
          >
            {shown ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
