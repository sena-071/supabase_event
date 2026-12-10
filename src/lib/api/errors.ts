/** Error codes from API_CONTRACT.md "Errors and security". */
export type ErrorKind =
  | "auth" // PT401
  | "forbidden" // PT403
  | "notFound" // PT404
  | "conflict" // PT409
  | "invalidCredentials"
  | "emailTaken"
  | "weakPassword"
  | "emailNotConfirmed"
  | "network"
  | "unknown";

export class ApiError extends Error {
  readonly code: string;
  readonly kind: ErrorKind;
  constructor(code: string, message: string) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.kind = classify(code, message);
  }
}

function classify(code: string, message: string): ErrorKind {
  switch (code) {
    case "PT401":
      return "auth";
    case "PT403":
      return "forbidden";
    case "PT404":
      return "notFound";
    case "PT409":
      return "conflict";
    case "invalid_credentials":
      return "invalidCredentials";
    case "user_already_exists":
    case "email_exists":
      return "emailTaken";
    case "weak_password":
      return "weakPassword";
    case "email_not_confirmed":
      return "emailNotConfirmed";
    case "network":
      return "network";
  }
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "invalidCredentials";
  if (m.includes("already registered")) return "emailTaken";
  if (m.includes("failed to fetch") || m.includes("network")) return "network";
  return "unknown";
}

export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  if (e && typeof e === "object") {
    const o = e as { code?: unknown; message?: unknown; name?: unknown };
    const code = typeof o.code === "string" ? o.code : typeof o.name === "string" ? o.name : "unknown";
    const message = typeof o.message === "string" ? o.message : "Unexpected error";
    return new ApiError(code, message);
  }
  return new ApiError("unknown", String(e));
}
