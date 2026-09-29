import type { VercelRequest } from "./vercel-types.js";

function headerValue(
  headers: VercelRequest["headers"],
  name: string
): string {
  const raw = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(raw)) return raw[0] || "";
  return raw || "";
}

/**
 * Protect cron / sync routes.
 * Vercel Cron sends Authorization: Bearer <CRON_SECRET> when CRON_SECRET is set.
 * Manual invokes must pass the same header (or ?secret= for local smoke).
 */
export function assertCronAuthorized(req: VercelRequest): void {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    if (process.env.VERCEL_ENV === "production") {
      throw new AuthError("CRON_SECRET is not configured");
    }
    return;
  }
  const header = headerValue(req.headers, "authorization");
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";
  const query =
    typeof req.query.secret === "string" ? req.query.secret : undefined;
  if (bearer !== secret && query !== secret) {
    throw new AuthError("Unauthorized");
  }
}

export class AuthError extends Error {
  status = 401;
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}
