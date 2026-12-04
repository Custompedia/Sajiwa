import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { CursorThreads } from "@/components/motion/CursorThreads";
import { PhotoWarmup } from "@/components/ui/PhotoWarmup";
import { SITE_ICONS, SITE_NAME, SITE_URL, pageMetadata } from "@/lib/site";
import { body, heading } from "@/lib/fonts";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    // Base for every relative URL in the head (canonical, hreflang, share image).
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    // Home-page defaults; each inner page overrides them with its own pageMetadata().
    ...pageMetadata({ lang, page: "", title: t.meta.title, description: t.meta.description }),
    icons: SITE_ICONS,
    robots: { index: true, follow: true },
    // Phone numbers and addresses are already real links; keep iOS from re-styling the text.
    formatDetection: { telephone: false, address: false, email: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#f4eee6", // cream, the page background
  colorScheme: "light",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html lang={lang} className={`${heading.variable} ${body.variable}`}>
      <body>
        <SmoothScroll>{children}</SmoothScroll>
        <CursorThreads />
        <PhotoWarmup />
      </body>
    </html>
  );
}
