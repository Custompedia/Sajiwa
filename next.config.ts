import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// `next dev` reads the CMS's local databases and bucket (.wrangler/state/v3, the ones the dashboard writes to), through
// the bindings in wrangler.jsonc. Builds and the Worker itself never run this.
if (process.env.NODE_ENV === "development") initOpenNextCloudflareForDev();

/*
 * Security headers for every response Next.js serves (pages, RSC payloads).
 * Files served straight from Cloudflare's static assets get the same set from
 * public/_headers. HSTS is left to Cloudflare (SSL/TLS > Edge Certificates).
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

/*
 * Framing: only this site may show its pages in a frame, except a Preview link (?preview=…), which the CMS dashboard
 * opens in one. Such a link is a draft, so it is kept out of search engines too. The dashboard is on workers.dev until
 * admin.sajiwa.co.id exists. CMS_ADMIN_ORIGIN, read when the site is built, replaces both addresses.
 */
const adminOrigins = [
  ...(process.env.CMS_ADMIN_ORIGIN ? [process.env.CMS_ADMIN_ORIGIN.replace(/\/+$/, "")] : ["https://admin.sajiwa.co.id", "https://sajiwa-admin.hello-aaf.workers.dev"]),
  ...(process.env.NODE_ENV === "development" ? ["http://localhost:5174"] : []),
];
const previewHeaders = [
  { key: "Content-Security-Policy", value: `frame-ancestors 'self' ${adminOrigins.join(" ")}` },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/:path*", missing: [{ type: "query", key: "preview" }], headers: [{ key: "X-Frame-Options", value: "SAMEORIGIN" }] },
      { source: "/:path*", has: [{ type: "query", key: "preview" }], headers: previewHeaders },
    ];
  },
  // Separate output dir for local production previews (dev keeps using .next).
  // Leave NEXT_DIST_DIR unset for the Cloudflare build: OpenNext reads ".next".
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  // src/app/global-not-found.tsx: the 404 page for URLs no route matches (the root layout is under [lang])
  experimental: { globalNotFound: true },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
