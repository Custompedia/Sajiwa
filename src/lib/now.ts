import { cacheLife } from "next/cache";

/**
 * The time the page was prerendered. The site is fully static (nothing is
 * revalidated), so time-dependent markup (upcoming vs past events) is right
 * as of the build; the client re-checks against its own clock (useNow).
 */
export async function renderTime() {
  "use cache";
  cacheLife("max");
  return Date.now();
}
