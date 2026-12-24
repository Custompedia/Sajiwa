import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { INSTAGRAM_URL } from "@/lib/contact";
import { getCms } from "@/lib/cms";
import { homeEventsCopy } from "@/lib/cms/copy";
import { visitTime } from "@/lib/cms/view";
import { eventCards } from "@/lib/events";
import { EventsPreview } from "./EventsPreview";

/** The home page's events, from the CMS on every visit: the one part of the page that is not prerendered. Goes in a <Suspense>. */
export async function HomeEvents({ lang, t }: { lang: Locale; t: Dictionary }) {
  const now = await visitTime();
  const cms = await getCms();
  const ev = t.pages.events;
  return (
    <EventsPreview
      events={eventCards(lang, cms)}
      serverNow={now}
      href={`/${lang}/events`}
      instagram={INSTAGRAM_URL}
      labels={{
        ...homeEventsCopy(t.homeEvents, cms.eventsPage, lang),
        kicker: t.nav.events,
        types: ev.board.types,
        type: ev.board.type,
        ended: ev.board.ended,
        all: ev.detail.back,
        follow: ev.follow.cta,
      }}
    />
  );
}

/** Its place until it arrives: the section's black ground, about as tall. */
export const HomeEventsFallback = () => <section aria-hidden className="min-h-[72rem] bg-charcoal max-md:min-h-[90rem]" />;
