/**
 * GEDAMAK mark: a progress ring drawn as a "G". The ring is the queue going
 * round; the gold dot at its tip is the person whose turn is next.
 * "Gedamak" (قدّامك) means "ahead of you" in Hassaniya.
 */
export function LogoMark({ size = 32, tone = "light" }: { size?: number; tone?: "light" | "dark" }) {
  const ring = tone === "dark" ? "#6EE7B7" : "#047857";
  const track = tone === "dark" ? "rgba(110,231,183,.22)" : "rgba(4,120,87,.16)";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="11" stroke={track} strokeWidth="3.2" />
      <path d="M23.78 8.22A11 11 0 1 0 27 16h-9" stroke={ring} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23.78" cy="8.22" r="2.9" fill="#C8A96B" />
    </svg>
  );
}

export function Logo({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} dir="ltr">
      <LogoMark tone={tone} />
      <span
        className={`text-[1.0625rem] font-extrabold tracking-[0.14em] ${tone === "dark" ? "text-white" : "text-ink"}`}
        style={{ fontFamily: "var(--font-manrope)" }}
      >
        GEDAMAK
      </span>
    </span>
  );
}
