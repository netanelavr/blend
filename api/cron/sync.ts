import { handleCronSync } from "../_lib/cron-handler.js";
import type { VercelRequest, VercelResponse } from "../_lib/vercel-types.js";

/**
 * Nightly sync — all sources in one invocation.
 * Prefer split routes on Hobby (maxDuration) when a single run times out:
 *   /api/cron/sync-apple | sync-shazam | sync-spotify
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const raw = typeof req.query.source === "string" ? req.query.source : "all";
  const source =
    raw === "apple" || raw === "shazam" || raw === "spotify" ? raw : "all";
  await handleCronSync(req, res, source);
}
