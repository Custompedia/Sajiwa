import type { ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { MoodboardButton } from "@/components/moodboard/MoodboardButton";

type Props = {
  lang: string;
  t: Dictionary;
  children: ReactNode;
};

/** Header, main, footer and the floating Book a Visit and moodboard buttons, shared by every inner page (same as the homepage). */
export function PageShell({ lang, t, children }: Props) {
  return (
    <>
      <Header lang={lang} nav={t.nav} />
      <main className="w-full overflow-x-clip">{children}</main>
      <Footer lang={lang} nav={t.nav} t={t.footer} waMessage={t.whatsapp.message} bookLabel={t.whatsapp.label} />
      <WhatsAppButton label={t.whatsapp.label} message={t.whatsapp.message} />
      <MoodboardButton lang={lang} label={t.moodboard.button} countLabel={t.moodboard.buttonCount} />
    </>
  );
}
