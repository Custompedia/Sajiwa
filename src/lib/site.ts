import type { Metadata } from "next";
import { defaultLocale, locales, type Locale } from "@/i18n/config";

/**
 * Public address of the site, without a trailing slash. Used for canonical
 * URLs, hreflang, Open Graph, the sitemap and robots.txt. Inlined at build
 * time: set NEXT_PUBLIC_SITE_URL where the build runs to preview on another
 * domain.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://sajiwa.co.id").replace(/\/+$/, "");
export const SITE_NAME = "SAJIWA";

/** Favicon and touch icon, the same on every page (the 404 page has no layout to inherit them from). */
export const SITE_ICONS: Metadata["icons"] = {
  icon: [
    { url: "/favicon.ico", sizes: "48x48" },
    { url: "/icon.svg", type: "image/svg+xml" },
  ],
  apple: "/apple-touch-icon.png",
};

/** Share image (1200×630), cropped from the hero's final frame. */
export const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630, alt: "SAJIWA showroom, BSB City Semarang" };

/** Inner pages, as path segments after the locale ("" is the home page). */
export const PAGES = ["", "about", "materials", "projects", "events", "careers"] as const;

const OG_LOCALE: Record<Locale, string> = { en: "en_US", id: "id_ID" };

/** "/en/about" for ("en", "about"), "/en" for ("en", ""). */
export const pagePath = (lang: Locale, page: string) => `/${lang}${page ? `/${page}` : ""}`;

/** hreflang map for one page: every locale plus x-default. */
export function languageAlternates(page: string) {
  return {
    ...Object.fromEntries(locales.map((l) => [l, pagePath(l, page)])),
    "x-default": pagePath(defaultLocale, page),
  };
}

/** Pages outside the sitemap: private to the visitor (the moodboard lives in their browser). */
type UnlistedPage = "moodboard";

type Page = (typeof PAGES)[number] | `brands/${string}` | `materials/${string}` | `events/${string}` | `projects/${string}` | UnlistedPage;
type ShareImage = { url: string; width?: number; height?: number; alt: string };

/**
 * Head tags every page needs beyond title + description: canonical URL,
 * hreflang alternates, Open Graph and Twitter card. Paths are resolved
 * against `metadataBase` (set in app/[lang]/layout.tsx). `image` replaces
 * the site's share image, e.g. with an event's poster or a project's cover.
 */
export function pageMetadata({ lang, page, title, description, image = OG_IMAGE }: { lang: Locale; page: Page; title: string; description: string; image?: ShareImage }): Metadata {
  const url = pagePath(lang, page);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(page) },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      locale: OG_LOCALE[lang],
      alternateLocale: locales.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}
