import type { ReactNode } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

type Props = {
  lang: string;
  t: Dictionary;
  children: ReactNode;
  /** Product pages carry their own WhatsApp actions; the floating button would cover them on phones. */
  floatingBook?: boolean;
};

/** Header, main and footer shared by every inner page (same as the homepage). */
export function PageShell({ lang, t, children, floatingBook = true }: Props) {
  return (
    <>
      <Header lang={lang} nav={t.nav} />
      <main className="w-full overflow-x-clip">{children}</main>
      <Footer lang={lang} nav={t.nav} t={t.footer} waMessage={t.whatsapp.message} bookLabel={t.whatsapp.label} />
      {floatingBook && <WhatsAppButton label={t.whatsapp.label} message={t.whatsapp.message} />}
    </>
  );
}
