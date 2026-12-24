import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// The prerendered pages are read from the Workers static assets. No R2 bucket, no
// queue, no tag cache: nothing is revalidated, and what the CMS changes (events,
// careers) is rendered on every visit (src/lib/cms).
// See https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
