export type ShareOutcome = "shared" | "copied" | "cancelled" | "failed";

export interface SharePayload {
  title: string;
  text: string;
  url: string;
}

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the textarea path when the Clipboard API is blocked.
  }

  try {
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    document.body.appendChild(field);
    field.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(field);
    return ok;
  } catch {
    return false;
  }
}

/** Prefer the native share sheet; copy the URL when sharing is unavailable or fails. */
export async function shareOrCopy(payload: SharePayload): Promise<ShareOutcome> {
  if (typeof navigator.share === "function") {
    const canShare =
      typeof navigator.canShare !== "function" || navigator.canShare(payload);
    if (canShare) {
      try {
        await navigator.share(payload);
        return "shared";
      } catch (err) {
        if (isAbortError(err)) return "cancelled";
      }
    }
  }

  return (await copyText(payload.url)) ? "copied" : "failed";
}
