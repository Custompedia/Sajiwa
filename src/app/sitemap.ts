import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { locales } from "@/i18n/config";
import { PAGES, SITE_URL, languageAlternates, pagePath } from "@/lib/site";
import { PRODUCTS } from "@/lib/products";
import { BRAND_ASSETS } from "@/lib/brands";
import { PROJECTS } from "@/lib/projects";
import { getCms } from "@/lib/cms";

/**
 * Every page, brand, product, event and project page in every language, each listing its translations (hreflang).
 * Events come from the CMS as they are now, without the examples made for a pitch.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const events = (await getCms()).events.filter((e) => !e.example);
  const pages: string[] = [
    ...PAGES,
    ...Object.keys(BRAND_ASSETS).map((id) => `brands/${id}`),
    ...PRODUCTS.map((p) => `materials/${p.slug}`),
    ...events.map((e) => `events/${e.slug}`),
    ...PROJECTS.map((p) => `projects/${p.slug}`),
  ];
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
