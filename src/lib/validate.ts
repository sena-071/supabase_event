export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const MIN_PASSWORD = 8;

/** Only allow same-site relative redirects after sign-in. */
export function safeNext(next: string | null, fallback = "/app") {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}
