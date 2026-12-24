import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { getCms, getPreview } from "@/lib/cms";

const BRANDS = new RegExp(`^(?:/(${locales.join("|")}))?/brands/?$`);
const SHOWROOM = new RegExp(`^(?:/(${locales.join("|")}))?/showroom/?$`);

/** The sections whose pages are records of the CMS, and what the way back is called. */
const SECTIONS = {
  events: { kind: "event", back: { en: "SAJIWA Events", id: "SAJIWA Events" } },
  projects: { kind: "project", back: { en: "SAJIWA Projects", id: "Proyek SAJIWA" } },
  materials: { kind: "material", back: { en: "Brands & Materials", id: "Brand & Material" } },
  brands: { kind: "brand", back: { en: "Brands & Materials", id: "Brand & Material" } },
} as const;
type Section = keyof typeof SECTIONS;

/**
 * Whether a record has a page: live in the CMS, or a draft opened through its Preview link. "unknown" while the
 * database does not answer: it may be newer than what the site still has.
 */
async function recordExists(section: Section, slug: string, preview: string | null): Promise<boolean | "unknown"> {
  const cms = await getCms();
  if (cms[section].some((x) => x.slug === slug)) return true;
  if (cms.outage) return "unknown";
  const draft = preview ? await getPreview(preview) : null;
  return draft?.kind === SECTIONS[section].kind && draft.ref === slug;
}

/** "Come back in a minute" instead of a 404, which would make search engines drop a real page. */
const tryAgain = (lang: "en" | "id", section: Section) =>
  new NextResponse(
    `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>SAJIWA</title><body style="font:1rem/1.6 sans-serif;display:grid;place-items:center;min-height:90vh;margin:0 1.5rem;text-align:center"><p>${
      lang === "id" ? "Halaman ini sedang tidak bisa dimuat. Silakan coba lagi sebentar lagi." : "This page cannot be loaded right now. Please try again in a moment."
    }<br><a href="/${lang}/${section === "brands" ? "materials" : section}" style="color:inherit">${SECTIONS[section].back[lang].replace("&", "&amp;")}</a></p></body></html>`,
    { status: 503, headers: { "content-type": "text/html; charset=utf-8", "retry-after": "60", "cache-control": "no-store" } },
  );

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The old Brands page is now Brands & Materials; old links and search results land there.
  const brands = pathname.match(BRANDS);
  if (brands) {
    request.nextUrl.pathname = `/${brands[1] ?? defaultLocale}/materials`;
    return NextResponse.redirect(request.nextUrl, 308);
  }

  // The Showroom page was removed; its old links land on the home page.
  const showroom = pathname.match(SHOWROOM);
  if (showroom) {
    request.nextUrl.pathname = `/${showroom[1] ?? defaultLocale}`;
    return NextResponse.redirect(request.nextUrl, 308);
  }

  const hasLocale = locales.some(
    (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`),
  );
  if (hasLocale) {
    // Event, project, material and brand pages exist for what the CMS has live. With Cache Components an unknown slug
    // still renders the not-found page but streams it with status 200, so send it to a path no
    // route matches: Next serves its not-found page there with a real 404 status.
    const record = pathname.match(/^\/([a-z]{2})\/(events|projects|materials|brands)\/([^/]+)\/?$/);
    if (record) {
      const section = record[2] as Section;
      const exists = await recordExists(section, record[3], request.nextUrl.searchParams.get("preview"));
      if (exists === "unknown") return tryAgain(record[1] === "id" ? "id" : "en", section);
      if (!exists) {
        request.nextUrl.pathname = `/${record[1]}/${section}/${record[3]}/not-found`;
        return NextResponse.rewrite(request.nextUrl);
      }
    }
    return;
  }

  // Every visitor starts in English, whatever the browser language; the header's EN/ID switch changes it.
  request.nextUrl.pathname = `/${defaultLocale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension.
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
