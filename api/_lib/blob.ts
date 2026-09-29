import { put } from "@vercel/blob";
import { blobPath } from "./http.js";
import type { ChartType, SourceName } from "./types.js";

export function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/**
 * Store a raw chart snapshot in Vercel Blob.
 * Path: archives/<source>/<daily|weekly>/<YYYY-MM-DD>/latest.<ext>
 */
export async function storeRawSnapshot(opts: {
  source: SourceName;
  chartType: ChartType;
  chartDate: string;
  extension: string;
  body: Uint8Array;
  contentType?: string;
}): Promise<string | null> {
  if (!hasBlobToken()) {
    console.warn("BLOB_READ_WRITE_TOKEN unset — skipping raw snapshot upload");
    return null;
  }
  const pathname = blobPath(
    opts.source,
    opts.chartType,
    opts.chartDate,
    opts.extension
  );
  const result = await put(pathname, Buffer.from(opts.body), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: opts.contentType || "application/octet-stream",
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  return result.url;
}
