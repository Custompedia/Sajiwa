import "server-only";
import { connection } from "next/server";
import { getCms, getPreview, type Preview, type Snapshot } from "./index";

export type View = {
  snapshot: Snapshot;
  /** "draft": a draft is laid over the live content; "expired": the Preview link no longer works, so this is live. */
  preview: "draft" | "expired" | null;
  /** The time of this visit. */
  now: number;
};

/** Waits for the request, so nothing after it is part of the build; returns the time of the visit. */
export async function visitTime() {
  await connection();
  return Date.now();
}

/**
 * What a page shows on this visit: the live content or, behind a Preview link (?preview=<token>), the draft.
 * `shows` says whether a draft belongs on this page. Waits for the request, so nothing after it is in the build.
 */
export async function getView(searchParams: Promise<Record<string, string | string[] | undefined>>, shows: (p: Preview) => boolean): Promise<View> {
  const now = await visitTime();
  const { preview: token } = await searchParams;
  if (typeof token !== "string" || !token) return { snapshot: await getCms(), preview: null, now };
  const draft = await getPreview(token);
  return draft && shows(draft) ? { snapshot: draft.snapshot, preview: "draft", now } : { snapshot: await getCms(), preview: "expired", now };
}

/** Robots tag of a page opened through a Preview link. */
export const NO_INDEX = { index: false, follow: false };
