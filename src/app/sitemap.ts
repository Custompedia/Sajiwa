import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { PAGES, SITE_URL, languageAlternates, pagePath } from "@/lib/site";
import { PRODUCTS } from "@/lib/products";

/** Every page and product page in every language, each listing its translations (hreflang). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: string[] = [...PAGES, ...PRODUCTS.map((p) => `materials/${p.slug}`)];
  return pages.flatMap((page) =>
    locales.map((lang) => ({
      url: SITE_URL + pagePath(lang, page),
      changeFrequency: page === "events" ? ("weekly" as const) : ("monthly" as const),
      priority: page === "" ? 1 : page.includes("/") ? 0.6 : 0.8,
      alternates: {
        languages: Object.fromEntries(Object.entries(languageAlternates(page)).map(([l, path]) => [l, SITE_URL + path])),
      },
    })),
  );
}
