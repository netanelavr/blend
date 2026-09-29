import { AuthError, assertCronAuthorized } from "./auth.js";
import { runSync, runSyncSource } from "./sync.js";
import type { SourceName } from "./types.js";
import type { VercelRequest, VercelResponse } from "./vercel-types.js";

function truthy(v: string | string[] | undefined): boolean {
  if (Array.isArray(v)) return truthy(v[0]);
  return v === "1" || v === "true" || v === "yes";
}

export async function handleCronSync(
  req: VercelRequest,
  res: VercelResponse,
  source: SourceName | "all"
): Promise<void> {
  try {
    if (req.method !== "GET" && req.method !== "POST") {
      res.status(405).json({ error: "Method not allowed" });
      return;
    }
    assertCronAuthorized(req);
    const force = truthy(req.query.force);
    const chartDate =
      typeof req.query.date === "string" ? req.query.date : null;
    const includeWeekly = !truthy(req.query.no_weekly);

    const summaries =
      source === "all"
        ? await runSync({ force, chartDate, includeWeekly })
        : await runSyncSource(source, { force, chartDate, includeWeekly });

    res.status(200).json({
      ok: true,
      source,
      force,
      chart_date: chartDate,
      results: summaries,
    });
  } catch (err) {
    const status = err instanceof AuthError ? err.status : 500;
    res.status(status).json({
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
