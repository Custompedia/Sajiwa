import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { productIndex } from "@/lib/products";
import { BRAND_ASSETS } from "@/lib/brands";
import { findEvent } from "@/lib/events";
import { findProject } from "@/lib/projects";

const BRANDS = new RegExp(`^(?:/(${locales.join("|")}))?/brands/?$`);
const SHOWROOM = new RegExp(`^(?:/(${locales.join("|")}))?/showroom/?$`);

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
    // Brand, event and project pages work the same way.
    const brand = pathname.match(/^\/([a-z]{2})\/brands\/([^/]+)\/?$/);
    if (brand && !Object.hasOwn(BRAND_ASSETS, brand[2])) {
      request.nextUrl.pathname = `/${brand[1]}/brands/${brand[2]}/not-found`;
      return NextResponse.rewrite(request.nextUrl);
    }
    const event = pathname.match(/^\/([a-z]{2})\/events\/([^/]+)\/?$/);
    if (event && !(await findEvent(event[2]))) {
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
