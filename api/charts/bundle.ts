import { loadPageData } from "../_lib/bundle.js";
import type { VercelRequest, VercelResponse } from "../_lib/vercel-types.js";

/**
 * Page data API.
 * - FIXTURES_ONLY=1 or no DATABASE_URL → synthetic fixtures
 * - else → blend latest Postgres daily charts (falls back to fixtures if empty)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }
  try {
    const { mode, bundle } = await loadPageData();
    res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    res.status(200).json({ mode, bundle });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
