import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Snapshot } from "@/lib/cms";
import { navCopy } from "@/lib/cms/copy";
import { contactOf } from "@/lib/contact";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { MoodboardButton } from "@/components/moodboard/MoodboardButton";

type Props = {
  lang: Locale;
  t: Dictionary;
  /** The menu, contact details and footer come from the CMS ("Kontak & Footer"). */
  cms: Snapshot;
  children: ReactNode;
};

/** Header, main, footer and the floating Book a Visit and moodboard buttons, shared by every page. */
export function PageShell({ lang, t, cms, children }: Props) {
  const { site, media } = cms;
  return (
    <>
      <Header lang={lang} nav={navCopy(t.nav, site, lang)} />
      <main className="w-full overflow-x-clip">{children}</main>
      <Footer lang={lang} site={site} media={media} />
      <WhatsAppButton label={site.booking.label[lang]} href={contactOf(site).whatsapp(site.booking.message[lang])} />
      <MoodboardButton lang={lang} label={t.moodboard.button} countLabel={t.moodboard.buttonCount} />
    </>
  );
}
