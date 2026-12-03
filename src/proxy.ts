import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { productIndex } from "@/lib/products";

const BRANDS = new RegExp(`^(?:/(${locales.join("|")}))?/brands/?$`);

function preferredLocale(request: NextRequest) {
  const header = request.headers.get("accept-language") ?? "";
  // "id" for Indonesian browsers, English for everyone else.
  return /(^|,)\s*(id|in)\b/i.test(header) ? "id" : defaultLocale;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The Brands page was merged into Materials; old links and search results land on its brand index.
  const brands = pathname.match(BRANDS);
  if (brands) {
    request.nextUrl.pathname = `/${brands[1] ?? preferredLocale(request)}/materials`;
    request.nextUrl.hash = "brands";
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
    return;
  }

  request.nextUrl.pathname = `/${preferredLocale(request)}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension.
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
