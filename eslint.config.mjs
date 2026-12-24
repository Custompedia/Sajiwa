import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-prod/**", // local production preview output
    ".open-next/**", // OpenNext (Cloudflare) build output
    ".wrangler/**",
    "admin/**", // the CMS dashboard: its own package, type-checked by `npm run build` in admin/
    "shared/**", // CMS code shared by the dashboard and the site, type-checked with the dashboard
    "assets-src/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
