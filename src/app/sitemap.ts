import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { PAGES, SITE_URL, languageAlternates, pagePath } from "@/lib/site";

/** Every page in every language, each listing its translations (hreflang). */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((page) =>
    locales.map((lang) => ({
      url: SITE_URL + pagePath(lang, page),
      changeFrequency: page === "events" ? ("weekly" as const) : ("monthly" as const),
      priority: page === "" ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(Object.entries(languageAlternates(page)).map(([l, path]) => [l, SITE_URL + path])),
      },
    })),
  );
}
