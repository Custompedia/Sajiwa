import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { contactOf } from "@/lib/contact";
import type { Preview } from "@/lib/cms";
import { eventsCopy } from "@/lib/cms/copy";
import { photoPosition, photoSrc } from "@/lib/cms/photo";
import { getView, NO_INDEX } from "@/lib/cms/view";
import { eventCards, eventDates, eventPhotos, splitEvents } from "@/lib/events";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { EventsAnnouncements } from "@/components/page/EventsAnnouncements";
import { EventsDocs } from "@/components/page/EventsDocs";
import { EventsFollow } from "@/components/page/EventsFollow";
import { PreviewBar } from "@/components/page/PreviewBar";

/*
 * Rendered on every visit from the CMS, so a Publish shows at once. The page waits for that content rather than
 * showing a placeholder first (a few milliseconds), so it opts out of the instant-navigation check.
 */
export const instant = false;

/** The documentation collage holds twelve photos. */
const DOCS_PHOTOS = 12;

/** The drafts this page can preview: its own settings. */
const shows = (p: Preview) => p.kind === "page" && p.ref === "events";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/events">): Promise<Metadata> {
  const { snapshot, preview } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = snapshot.eventsPage;
  const metadata = pageMetadata({ lang, page: "events", title: meta.title[lang], description: meta.description[lang] });
  return preview ? { ...metadata, robots: NO_INDEX } : metadata;
}

/**
 * Talks & Events, a board of announcements: hero → the event cards in
 * Upcoming / Past (white) → photos from past gatherings (black) → where new
 * dates are announced (white) → footer (black).
 */
export default async function EventsPage({ params, searchParams }: PageProps<"/[lang]/events">) {
  const { snapshot, preview, now } = await getView(searchParams, shows);
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = await getDictionary(lang);
  const p = eventsCopy(t.pages.events, snapshot.eventsPage, lang);
  const hero = snapshot.eventsPage.hero.photo;

  const contact = contactOf(snapshot.site);
  const cards = eventCards(lang, snapshot);

  // photos from the real past events, most recent first
  const documented = splitEvents(snapshot.events.filter((e) => !e.example), now).past.filter((e) => e.gallery.length);
  const photos = documented.flatMap((e) => eventPhotos(e, lang, snapshot.media)).slice(0, DOCS_PHOTOS);
  const source = documented[0];

  return (
    <PageShell lang={lang} t={t} cms={snapshot}>
      <PageHero image={photoSrc(hero.id, snapshot.media)} position={photoPosition(hero.focus)} shade={0.45} kicker={p.hero.kicker} title={p.hero.title} description={p.hero.description} />
      <EventsAnnouncements
        kicker={p.board.kicker}
        title={p.board.title}
        events={cards}
        serverNow={now}
        labels={p.board}
        instagram={contact.instagram}
      />
      {source && (
        <EventsDocs
          kicker={p.docs.kicker}
          title={p.docs.title}
          photos={photos}
          labels={{ ...p.detail.photos, list: p.detail.photos.list.replace("{event}", source.title[lang]) }}
          source={{
            href: `/${lang}/events/${source.slug}`,
            label: `${p.docs.from.replace("{event}", source.title[lang])} · ${eventDates(source, lang).short}`,
          }}
        />
      )}
      <EventsFollow
        kicker={p.follow.kicker}
        heading={p.follow.heading}
        primary={{ href: contact.instagram, label: p.follow.cta }}
        secondary={{ href: contact.whatsapp(p.follow.message), label: p.follow.secondary }}
      />
      <PreviewBar preview={preview} t={t.preview} />
    </PageShell>
  );
}
