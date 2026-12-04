import type { Metadata } from "next";
import "./globals.css";
import { defaultLocale } from "@/i18n/config";
import { body, heading } from "@/lib/fonts";
import { SITE_ICONS, SITE_NAME } from "@/lib/site";
import { NotFound } from "@/components/page/NotFound";

export const metadata: Metadata = {
  title: `Page not found - ${SITE_NAME}`,
  icons: SITE_ICONS,
};

/**
 * The 404 page for any URL no route matches, which is also where src/proxy.ts
 * sends unknown product, project and event slugs. It is a whole document: the
 * root layout sits under [lang], so nothing wraps this file.
 */
export default function GlobalNotFound() {
  return (
    <html lang={defaultLocale} className={`${heading.variable} ${body.variable}`}>
      <body className="bg-charcoal">
        <NotFound />
      </body>
    </html>
  );
}
