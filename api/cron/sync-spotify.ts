import { handleCronSync } from "../_lib/cron-handler.js";
import type { VercelRequest, VercelResponse } from "../_lib/vercel-types.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await handleCronSync(req, res, "spotify");
}
