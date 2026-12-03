import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/site";
import { INSTAGRAM_URL, whatsappHref } from "@/lib/contact";
import { EVENTS, eventCopy, eventDates, eventSpan, getEvents, splitEvents } from "@/lib/events";
import { renderTime } from "@/lib/now";
import { PageShell } from "@/components/page/PageShell";
import { PageHero } from "@/components/page/PageHero";
import { EventsAnnouncements } from "@/components/page/EventsAnnouncements";
import type { EventCard } from "@/components/page/EventsBoard";
import { EventsDocs } from "@/components/page/EventsDocs";
import { EventsFollow } from "@/components/page/EventsFollow";

/** The documentation collage holds twelve photos. */
const DOCS_PHOTOS = 12;

export async function generateMetadata({ params }: PageProps<"/[lang]/events">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const { meta } = (await getDictionary(lang)).pages.events;
  return pageMetadata({ lang, page: "events", title: meta.title, description: meta.description });
}

/**
 * Talks & Events, a board of announcements: hero → the event cards in
 * Upcoming / Past (cream) → photos from past gatherings (black) → where new
 * dates are announced (cream) → footer (black).
 */
export default async function EventsPage({ params }: PageProps<"/[lang]/events">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [t, events, now] = await Promise.all([getDictionary(lang), getEvents(), renderTime()]);
  const p = t.pages.events;

  const cards: EventCard[] = events.map((e) => {
    const copy = eventCopy(e, lang, t.events.items);
    const d = eventDates(e, lang);
    return {
      slug: e.slug,
      href: `/${lang}/events/${e.slug}`,
      type: e.type,
      title: copy.title,
      month: d.month,
      day: d.day,
      when: d.time ? `${d.short} · ${d.time}` : d.short,
      place: `${e.venue.name}, ${e.venue.city}`,
      poster: e.poster,
      posterPosition: e.posterPosition,
      posterAlt: copy.posterAlt,
      ...eventSpan(e),
      sample: e.sample,
    };
  });

  // photos from the real past events, most recent first
  const documented = splitEvents(EVENTS, now).past.filter((e) => e.gallery?.length);
  const photos = documented
    .flatMap((e) => {
      const copy = eventCopy(e, lang, t.events.items);
      return e.gallery!.map((src, i) => ({ src, alt: copy.galleryAlt?.[i] ?? copy.title }));
    })
    .slice(0, DOCS_PHOTOS);
  const source = documented[0];

  return (
    <PageShell lang={lang} t={t}>
      <PageHero image="/home/events/arsitektour-sajiwa-6.webp" position="50% 62%" shade={0.45} kicker={p.hero.kicker} title={p.hero.title} description={p.hero.description} />
      <EventsAnnouncements
        kicker={p.board.kicker}
        title={p.board.title}
        events={cards}
        serverNow={now}
        labels={p.board}
        instagram={INSTAGRAM_URL}
      />
      {source && (
        <EventsDocs
          kicker={p.docs.kicker}
          title={p.docs.title}
          photos={photos}
          labels={{ ...p.detail.photos, list: p.detail.photos.list.replace("{event}", eventCopy(source, lang, t.events.items).title) }}
          source={{
            href: `/${lang}/events/${source.slug}`,
            label: `${p.docs.from.replace("{event}", eventCopy(source, lang, t.events.items).title)} · ${eventDates(source, lang).short}`,
          }}
        />
      )}
      <EventsFollow
        kicker={p.follow.kicker}
        heading={p.follow.heading}
        primary={{ href: INSTAGRAM_URL, label: p.follow.cta }}
        secondary={{ href: whatsappHref(p.follow.message), label: p.follow.secondary }}
      />
    </PageShell>
  );
}
