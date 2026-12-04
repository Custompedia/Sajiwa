import type { NextConfig } from "next";

/*
 * Security headers for every response Next.js serves (pages, RSC payloads).
 * Files served straight from Cloudflare's static assets get the same set from
 * public/_headers. HSTS is left to Cloudflare (SSL/TLS > Edge Certificates).
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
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
