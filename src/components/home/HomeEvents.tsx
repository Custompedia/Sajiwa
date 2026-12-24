import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { contactOf } from "@/lib/contact";
import type { Snapshot } from "@/lib/cms";
import { homeEventsCopy } from "@/lib/cms/copy";
import { eventCards } from "@/lib/events";
import { EventsPreview } from "./EventsPreview";

/** The home page's events. `now`: the time of the visit. */
export function HomeEvents({ lang, t, cms, now }: { lang: Locale; t: Dictionary; cms: Snapshot; now: number }) {
  const ev = t.pages.events;
  return (
    <EventsPreview
      events={eventCards(lang, cms)}
      serverNow={now}
      href={`/${lang}/events`}
      instagram={contactOf(cms.site).instagram}
      labels={{
        ...homeEventsCopy(t.homeEvents, cms.eventsPage, lang),
        kicker: cms.site.nav.events[lang],
        types: ev.board.types,
        type: ev.board.type,
        ended: ev.board.ended,
        all: ev.detail.back,
        follow: ev.follow.cta,
      }}
    />
  );
}
