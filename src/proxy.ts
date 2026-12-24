import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { productIndex } from "@/lib/products";
import { BRAND_ASSETS } from "@/lib/brands";
import { getCms, getPreview } from "@/lib/cms";
import { findProject } from "@/lib/projects";

const BRANDS = new RegExp(`^(?:/(${locales.join("|")}))?/brands/?$`);
const SHOWROOM = new RegExp(`^(?:/(${locales.join("|")}))?/showroom/?$`);

/**
 * Whether an event has a page: live in the CMS, or a draft opened through its Preview link. "unknown" while the
 * database does not answer: the event may be newer than what the site still has.
 */
async function eventExists(slug: string, preview: string | null): Promise<boolean | "unknown"> {
  const { events, outage } = await getCms();
  if (events.some((e) => e.slug === slug)) return true;
  if (outage) return "unknown";
  const draft = preview ? await getPreview(preview) : null;
  return draft?.kind === "event" && draft.ref === slug;
}

/** "Come back in a minute" instead of a 404, which would make search engines drop a real event. */
const tryAgain = (lang: string) =>
  new NextResponse(
    `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>SAJIWA</title><body style="font:1rem/1.6 sans-serif;display:grid;place-items:center;min-height:90vh;margin:0 1.5rem;text-align:center"><p>${
      lang === "id" ? "Halaman ini sedang tidak bisa dimuat. Silakan coba lagi sebentar lagi." : "This page cannot be loaded right now. Please try again in a moment."
    }<br><a href="/${lang}/events" style="color:inherit">SAJIWA Events</a></p></body></html>`,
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
    // Product pages are prerendered for known slugs only. With Cache Components an unknown slug
    // still renders the not-found page but streams it with status 200, so send it to a path no
    // route matches: Next serves its not-found page there with a real 404 status.
    const product = pathname.match(/^\/([a-z]{2})\/materials\/([^/]+)\/?$/);
    if (product && productIndex(product[2]) === -1) {
      request.nextUrl.pathname = `/${product[1]}/materials/${product[2]}/not-found`;
      return NextResponse.rewrite(request.nextUrl);
    }
    // Brand, event and project pages work the same way (events come from the CMS, so this is the one that reads it).
    const brand = pathname.match(/^\/([a-z]{2})\/brands\/([^/]+)\/?$/);
    if (brand && !Object.hasOwn(BRAND_ASSETS, brand[2])) {
      request.nextUrl.pathname = `/${brand[1]}/brands/${brand[2]}/not-found`;
      return NextResponse.rewrite(request.nextUrl);
    }
    const event = pathname.match(/^\/([a-z]{2})\/events\/([^/]+)\/?$/);
    const exists = !event || (await eventExists(event[2], request.nextUrl.searchParams.get("preview")));
    if (event && exists === "unknown") return tryAgain(event[1] === "id" ? "id" : "en");
    if (event && !exists) {
      request.nextUrl.pathname = `/${event[1]}/events/${event[2]}/not-found`;
      return NextResponse.rewrite(request.nextUrl);
    }
    const project = pathname.match(/^\/([a-z]{2})\/projects\/([^/]+)\/?$/);
    if (project && !findProject(project[2])) {
      request.nextUrl.pathname = `/${project[1]}/projects/${project[2]}/not-found`;
      return NextResponse.rewrite(request.nextUrl);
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
